/**
 * Same-origin API proxy for the deployed frontend.
 *
 * The browser only ever calls `/api/...` on the frontend origin; this function
 * forwards the request to `BACKEND_URL` and streams the response back. That
 * keeps auth cookies first-party (Safari rejects third-party cookies) and means
 * the backend's CORS/CSRF allowlist only sees the frontend origin.
 *
 * It runs on the edge runtime rather than as a `vercel.json` rewrite because
 * rewrites cannot read environment variables and the legacy `routes` form does
 * not resolve `${BACKEND_URL}` reliably at request time — a missing value
 * produced Vercel's own NOT_FOUND instead of a proxy request.
 *
 * Local development does not use this file: the Vite dev server proxies `/api`
 * to `http://localhost:3001` (see vite.config.js).
 *
 * Limits to keep in mind (Vercel functions): request bodies up to 4.5 MB and a
 * maximum execution duration. Image uploads above 4.5 MB do not use this proxy:
 * the client sends them straight to `BACKEND_URL` (see `uploadMultipart` in
 * axiosInstance.js), so the API's own 5 MB limit still applies. Long-lived SSE
 * streams are re-established by EventSource when the platform closes them.
 */
export const config = { runtime: "edge" };

/** Never forwarded: connection-level headers, plus body length/encoding. */
const DROPPED_REQUEST_HEADERS = new Set([
  "accept-encoding",
  "connection",
  "content-length",
  "host",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
]);

/** Never returned as-is: fetch already decodes the body. */
const DROPPED_RESPONSE_HEADERS = new Set([
  "connection",
  "content-encoding",
  "content-length",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
]);

const NO_BODY_STATUSES = new Set([204, 205, 304]);

const jsonResponse = (status, message) =>
  new Response(JSON.stringify({ success: false, message }), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });

/**
 * Normalises `BACKEND_URL` into an origin (plus an optional base path).
 * Trailing slashes are dropped, and a value that already ends in `/api` is
 * accepted because the incoming path always starts with `/api`.
 */
export const resolveBackendOrigin = (value) => {
  const raw = String(value || "").trim();

  if (!raw) {
    return "";
  }

  let parsed;

  try {
    parsed = new URL(raw);
  } catch {
    return "";
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return "";
  }

  const basePath = parsed.pathname.replace(/\/+$/, "");
  const withoutApiSuffix = basePath === "/api" ? "" : basePath;

  return `${parsed.origin}${withoutApiSuffix}`;
};

export default async function handler(request) {
  const backendOrigin = resolveBackendOrigin(process.env.BACKEND_URL);

  if (!backendOrigin) {
    return jsonResponse(
      503,
      "The API proxy is not configured. Set BACKEND_URL in the Vercel project to the backend origin (for example https://your-backend.onrender.com) and redeploy.",
    );
  }

  const incomingUrl = new URL(request.url);
  const targetUrl = `${backendOrigin}${incomingUrl.pathname}${incomingUrl.search}`;

  const upstreamHeaders = new Headers();

  request.headers.forEach((value, key) => {
    if (!DROPPED_REQUEST_HEADERS.has(key.toLowerCase())) {
      upstreamHeaders.set(key, value);
    }
  });

  // The backend mints absolute URLs and checks CSRF from these two headers.
  upstreamHeaders.set("x-forwarded-host", incomingUrl.host);
  upstreamHeaders.set("x-forwarded-proto", incomingUrl.protocol.replace(":", ""));

  const init = {
    method: request.method,
    headers: upstreamHeaders,
    redirect: "manual",
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = request.body;
    // Required by fetch when the request body is a stream.
    init.duplex = "half";
  }

  let upstream;

  try {
    upstream = await fetch(targetUrl, init);
  } catch {
    return jsonResponse(
      502,
      "The API is unreachable. Check that BACKEND_URL is correct and the backend service is running.",
    );
  }

  const responseHeaders = new Headers();

  upstream.headers.forEach((value, key) => {
    const header = key.toLowerCase();

    if (header !== "set-cookie" && !DROPPED_RESPONSE_HEADERS.has(header)) {
      responseHeaders.set(key, value);
    }
  });

  // Refresh cookies must reach the browser separately, never comma-joined.
  const setCookies =
    typeof upstream.headers.getSetCookie === "function"
      ? upstream.headers.getSetCookie()
      : [];

  if (!setCookies.length) {
    const singleCookie = upstream.headers.get("set-cookie");

    if (singleCookie) {
      setCookies.push(singleCookie);
    }
  }

  for (const cookie of setCookies) {
    responseHeaders.append("set-cookie", cookie);
  }

  if (!responseHeaders.has("cache-control")) {
    responseHeaders.set("cache-control", "no-store");
  }

  const bodyAllowed =
    request.method !== "HEAD" && !NO_BODY_STATUSES.has(upstream.status);

  return new Response(bodyAllowed ? upstream.body : null, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });
}
