// Fire-and-forget call that wakes the API as soon as the app loads.
//
// The deployed backend sleeps when it has no traffic, and a cold start takes
// up to a minute. Starting the boot at page load means the server is usually
// awake by the time the user submits the sign-in form. The call shows no
// spinner and no toast: a failed wake-up must not reach the user.
const WARM_PATH = "/api/health";

export const warmBackend = () => {
  if (typeof fetch !== "function") {
    return;
  }

  fetch(WARM_PATH, { cache: "no-store", credentials: "omit" }).catch(() => {});
};

export default warmBackend;
