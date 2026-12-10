import { toast } from "sonner";

// One toast engine for the whole app. Every screen calls this helper instead
// of a library directly, so the look, the wording and the recovery actions
// stay the same everywhere.

const DEFAULT_DURATION = 4200;
const OFFLINE_TOAST_ID = "fintrack-offline";

export const isOffline = () =>
  typeof navigator !== "undefined" && navigator.onLine === false;

const readServerMessage = (error) =>
  error?.response?.data?.message || error?.response?.data?.error || "";

const readErrorCode = (error) =>
  error?.response?.data?.code || error?.response?.data?.errorCode || "";

const isTimeout = (error) =>
  !error?.response &&
  (error?.code === "ECONNABORTED" ||
    error?.code === "ETIMEDOUT" ||
    /timeout/i.test(String(error?.message || "")));

const isNetworkFailure = (error) =>
  !error?.response &&
  (error?.code === "ERR_NETWORK" ||
    error?.code === "ECONNREFUSED" ||
    /network error/i.test(String(error?.message || "")));

const buildRetryAction = (retry) =>
  typeof retry === "function" ? { label: "Retry", onClick: retry } : undefined;

/**
 * Turns a failed request into a short, human message plus a recovery action.
 * The caller keeps control of the toast; nothing is shown from here.
 */
export const describeApiError = (error, fallbackContext = "", options = {}) => {
  const status = error?.response?.status;
  const code = readErrorCode(error);
  const serverMessage = readServerMessage(error);
  const retry = buildRetryAction(options.retry);

  if (isOffline()) {
    return {
      title: "You're offline",
      description: "Changes will pause until you reconnect.",
      duration: 6000,
    };
  }

  if (status === 429) {
    return {
      title: "Slow down — rate limit reached",
      description: "Try again in a few seconds.",
      duration: 5000,
    };
  }

  if (
    status === 422 &&
    (code === "PDF_PASSWORD_REQUIRED" || code === "INVALID_PDF_PASSWORD")
  ) {
    return {
      title: "Statement locked",
      description: "Enter your bank PDF password to unlock.",
      duration: 7000,
    };
  }

  if (status === 413) {
    return {
      title: "File too large",
      description: "It exceeds the 4.5 MB proxy limit — retrying via direct upload…",
      duration: 6000,
    };
  }

  if (status === 401) {
    return {
      title: "Session expired",
      description: "Sign in again to continue.",
      duration: 5000,
    };
  }

  if (status === 403) {
    return {
      title: "Not allowed",
      description:
        serverMessage || "Your account does not have access to this action.",
      duration: 5000,
    };
  }

  if (status === 404) {
    return {
      title: "Not found",
      description: serverMessage || "That item no longer exists.",
      duration: 5000,
    };
  }

  if ((status && status >= 500) || isTimeout(error) || isNetworkFailure(error)) {
    return {
      title: "Server is waking up",
      description: "Cold start or a dropped connection. Try again in a moment.",
      action: retry,
      duration: 8000,
    };
  }

  return {
    title: fallbackContext || "Something went wrong",
    description: serverMessage || "Please try again.",
    action: retry,
    duration: DEFAULT_DURATION,
  };
};

const show = (type, title, description, action, options = {}) =>
  toast[type](title, {
    description,
    action,
    duration: options.duration ?? DEFAULT_DURATION,
    id: options.id,
  });

export const notify = {
  success: (title, description, action, options) =>
    show("success", title, description, action, options),

  error: (title, description, action, options) =>
    show("error", title, description, action, options),

  info: (title, description, action, options) =>
    show("info", title, description, action, options),

  warning: (title, description, action, options) =>
    show("warning", title, description, action, options),

  /** Loading toast that becomes a success or an actionable error. */
  promise: (promise, { loading, success, error } = {}) =>
    toast.promise(promise, {
      loading: typeof loading === "string" ? loading : "Working…",
      success: (data) =>
        typeof success === "function" ? success(data) : success || "Done",
      error: (failure) =>
        typeof error === "function" ? error(failure) : error || "That did not work",
    }),

  /** Maps an HTTP or network failure to a friendly toast. */
  apiError: (error, fallbackContext, options = {}) => {
    const mapped = describeApiError(error, fallbackContext, options);

    return toast.error(mapped.title, {
      description: mapped.description,
      action: mapped.action,
      duration: mapped.duration,
      id: options.id,
    });
  },

  offline: () =>
    toast.error("You're offline", {
      id: OFFLINE_TOAST_ID,
      description: "Changes will pause until you reconnect.",
      duration: Infinity,
      dismissible: false,
    }),

  online: () =>
    toast.success("Back online", {
      id: OFFLINE_TOAST_ID,
      description: "Your changes will sync now.",
      duration: 3000,
    }),

  dismiss: (id) => toast.dismiss(id),
};

export default notify;
