// Session helpers shared by the logout flow and the Axios interceptor

/** Keys written by the legacy auth context / older builds. */
const LEGACY_AUTH_KEYS = ["id", "role", "token", "user"];

export const clearLegacyAuthStorage = () => {
  try {
    LEGACY_AUTH_KEYS.forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // Storage can be unavailable (private mode, blocked cookies); session state
    // in Redux is still cleared by the caller.
  }
};

let redirecting = false;

// Sends the browser to the login screen at most once per session
export const redirectToLogin = () => {
  if (typeof window === "undefined" || redirecting) {
    return false;
  }

  const path = window.location?.pathname || "";

  if (path === "/login") {
    return false;
  }

  redirecting = true;
  window.location.assign("/login");
  return true;
};

/** Called when a new session is established, so the next logout may redirect. */
export const resetRedirectGuard = () => {
  redirecting = false;
};
