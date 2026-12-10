import { store } from "../../store/store";
import { logoutSession } from "../../store/slices/authSlice";
import { clearLegacyAuthStorage, redirectToLogin } from "./session";

// The one logout implementation
export const logout = () => {
  clearLegacyAuthStorage();

  // dispatch(logoutSession()) clears Redux synchronously before the request.
  const pending = store.dispatch(logoutSession());

  redirectToLogin();

  return pending;
};
