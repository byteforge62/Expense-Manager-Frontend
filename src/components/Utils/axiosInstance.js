import axios from "axios";
import { startLoading, stopLoading } from "../../store/slices/uiSlice";
import { logout, updateToken } from "../../store/slices/authSlice";
import { clearLegacyAuthStorage, redirectToLogin } from "./session";
import {
  createSingleFlight,
  ensureIdempotencyKey,
  isAuthExemptRequest,
  isMutatingMethod,
  isRetryableNetworkError,
  shouldRetryMethod,
} from "./httpPolicy";
import {
  isCacheableRequest,
  requestCache,
  requestCacheKey,
} from "./requestCache";

/**
 * --- AXIOS GLOBAL CONFIGURATION ---
 * We use a custom instance to handle common logic like headers,
 * auth tokens, and automatic error handling.
 */

let store;

// Hack: We need the Redux store to dispatch actions from here
export const injectStore = (_store) => {
  store = _store;
};

// Same-origin by default: Vercel proxies /api to the backend (vercel.json) and
// the Vite dev server proxies it to localhost:3001 (vite.config.js). That keeps
// auth cookies first-party, so Safari accepts them.
const DEFAULT_API_BASE_URL = "/api";

/**
 * `VITE_API_BASE_URL` is only an optional override for a deployment where the
 * browser must call the backend directly. Leave it unset to use the `/api`
 * proxy. `VITE_API_URL` is accepted as an alias; `VITE_API_BASE_URL` wins.
 */
const readConfiguredBaseUrl = () =>
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  DEFAULT_API_BASE_URL;

/**
 * Normalises the configured host into `<origin>/api`: trailing slashes are
 * dropped and the `/api` suffix is appended only when missing, so joining a
 * base with an endpoint can never produce `//api` or `/api/api`.
 */
export const resolveApiBaseUrl = (baseUrl = readConfiguredBaseUrl()) => {
  const rawBaseUrl = String(baseUrl || DEFAULT_API_BASE_URL).trim();
  const cleanedBaseUrl = rawBaseUrl.replace(/\/+$/, "");
  return cleanedBaseUrl.endsWith("/api") ? cleanedBaseUrl : `${cleanedBaseUrl}/api`;
};

const API_BASE_URL = resolveApiBaseUrl();

// A lost response is retried once, and only for methods that are safe to repeat.
const NETWORK_RETRY_DELAY_MS = 2000;

/**
 * Resolved on first use: tests stub `axios` without the adapter registry, and
 * importing this module must stay side-effect free for them.
 */
let resolvedDefaultAdapter;

const getDefaultAdapter = () => {
  if (!resolvedDefaultAdapter) {
    resolvedDefaultAdapter =
      typeof axios.getAdapter === "function"
        ? axios.getAdapter(axios.defaults?.adapter)
        : axios.defaults?.adapter;
  }

  return resolvedDefaultAdapter;
};

/**
 * Reads go through the per-user response cache: a repeated read inside the
 * TTL is answered from memory, and two components asking for the same read at
 * the same time share one request. Writes bypass it (no cache key).
 */
const cachedAdapter = async (config) => {
  if (!config._cacheKey) {
    return getDefaultAdapter()(config);
  }

  const response = await requestCache.getOrFetch(config._cacheKey, () =>
    getDefaultAdapter()(config),
  );

  // Every caller gets its own config so the interceptors see their request.
  return { ...response, config };
};

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000,
  adapter: cachedAdapter,
  withCredentials: true, // Crucial for sending/receiving HttpOnly cookies
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * The backend origin baked in at build time from Vercel's `BACKEND_URL`
 * (vite.config.js `define`). Empty in development and in builds without it,
 * where every upload can use the same-origin `/api` proxy.
 */
const readDirectApiOrigin = () =>
  typeof __API_DIRECT_ORIGIN__ === "string" ? __API_DIRECT_ORIGIN__.trim() : "";

export const resolveDirectApiBaseUrl = (origin) => {
  const cleaned = String(origin || "").trim().replace(/\/+$/, "");

  if (!cleaned) {
    return "";
  }

  return cleaned.endsWith("/api") ? cleaned : `${cleaned}/api`;
};

export const DIRECT_API_BASE_URL = resolveDirectApiBaseUrl(readDirectApiOrigin());

/**
 * Vercel caps request bodies sent to a function at 4.5 MB. Uploads at or below
 * that stay on the proxy; anything larger goes straight to the backend, which
 * accepts up to 5 MB. The direct request authenticates with the same Bearer
 * token, so it needs neither the proxy nor a cookie. A 413 from the proxy takes
 * the same path, which also covers multipart overhead.
 */
export const PROXY_UPLOAD_LIMIT_BYTES = 4.5 * 1000 * 1000;

export const uploadMultipart = async (
  url,
  body,
  { size = 0, client = axiosInstance, directBaseUrl = DIRECT_API_BASE_URL } = {},
) => {
  if (directBaseUrl && Number(size) > PROXY_UPLOAD_LIMIT_BYTES) {
    return client.post(url, body, { baseURL: directBaseUrl });
  }

  try {
    return await client.post(url, body);
  } catch (error) {
    if (error.response?.status !== 413 || !directBaseUrl) {
      throw error;
    }

    return client.post(url, body, { baseURL: directBaseUrl });
  }
};

const readAccessToken = (response) =>
  response?.data?.data?.token || response?.data?.token;

const requestRefresh = async () => {
  // Raw axios (not this instance): the refresh endpoint must never re-enter
  // the 401 interceptor, and it authenticates with the httpOnly cookie.
  const response = await axios.post(
    `${API_BASE_URL}/user/refresh-token`,
    {},
    { withCredentials: true },
  );

  const token = readAccessToken(response);

  if (!token) {
    throw new Error("Token refresh did not return an access token");
  }

  store?.dispatch(updateToken(token));

  return token;
};

/**
 * One refresh request for however many requests received a 401 at once.
 * Every caller awaits the same promise, so token rotation cannot race.
 */
const refreshAccessToken = createSingleFlight(requestRefresh);

/** Retries a request once the shared refresh has produced a new token. */
const retryAfterRefresh = async (config) => {
  await refreshAccessToken();
  return axiosInstance(config);
};

const releaseGlobalLoader = (config) => {
  if (store && config?._globalLoading) {
    config._globalLoading = false;
    store.dispatch(stopLoading());
  }
};

/**
 * Ends the client session: Redux first (private routes stop rendering and the
 * request interceptor stops attaching a token), then storage and redirect.
 */
const endSession = () => {
  requestCache.clear();
  store?.dispatch(logout());
  clearLegacyAuthStorage();
  redirectToLogin();
};

// --- REQUEST INTERCEPTOR ---
// Runs before every single request we make
axiosInstance.interceptors.request.use(
  (config) => {
    // 0. Reads are cacheable per user for a few seconds. A hit skips the
    //    spinner as well, because there is no network wait to cover.
    if (isCacheableRequest(config)) {
      const key = requestCacheKey({
        userId: store?.getState()?.auth?.user?._id,
        url: config.url,
        params: config.params,
      });

      if (key) {
        config._cacheKey = key;

        if (requestCache.read(key)) {
          config.skipGlobalLoader = true;
        }
      }
    }

    // 1. Show the global loading spinner unless told otherwise
    if (store && !config.skipGlobalLoader) {
      config._globalLoading = true;
      store.dispatch(startLoading(config.loadingText));
    }

    // 2. Attach the JWT token if we have one in state
    const token = store?.getState()?.auth?.token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // 3. Financial mutations carry an idempotency key so a retry replays the
    //    original result instead of creating a second record.
    ensureIdempotencyKey(config);

    return config;
  },
  (error) => {
    // Hide loader if request setup fails
    if (store && error.config?._globalLoading) {
      store.dispatch(stopLoading());
    }
    return Promise.reject(error);
  },
);

// --- RESPONSE INTERCEPTOR ---
// Runs after every response or error from the server
axiosInstance.interceptors.response.use(
  (response) => {
    // A committed write can change any of the cached reads; drop them so the
    // next read reflects the mutation instead of waiting out the TTL.
    if (isMutatingMethod(response.config?.method)) {
      requestCache.clear();
    }

    // Hide loader on success
    if (store && response.config?._globalLoading) {
      store.dispatch(stopLoading());
    }
    return response;
  },
  async (error) => {
    const { config, response } = error;

    if (!config) {
      return Promise.reject(error);
    }

    // --- CASE 1: TOKEN EXPIRED (401) ---
    // One shared refresh, then a single retry. Auth endpoints are excluded so
    // a bad password can never trigger a refresh/redirect loop.
    if (response?.status === 401 && !config._retry && !isAuthExemptRequest(config)) {
      config._retry = true;
      releaseGlobalLoader(config);

      try {
        return await retryAfterRefresh(config);
      } catch (refreshError) {
        // Refresh failed (refresh token also expired): end the session once.
        endSession();
        return Promise.reject(refreshError);
      }
    }

    // --- CASE 2: NETWORK/TIMEOUT ERRORS ---
    // Retried only for safe methods. A write whose response was lost may have
    // already been applied, so it is surfaced to the caller instead.
    if (
      !config._networkRetry &&
      shouldRetryMethod(config.method) &&
      isRetryableNetworkError(error)
    ) {
      config._networkRetry = true;
      releaseGlobalLoader(config);
      await new Promise((resolve) => setTimeout(resolve, NETWORK_RETRY_DELAY_MS));
      return axiosInstance(config);
    }

    // Hide the loader if an error happens
    releaseGlobalLoader(config);
    return Promise.reject(error);
  },
);

export default axiosInstance;
