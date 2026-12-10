import { createContext, useCallback, useContext, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  selectAuthToken,
  selectCurrentUser,
  updateUser as updateUserAction,
} from "../store/slices/authSlice";
import { logout } from "../components/utils/logout";

// Redux (state.auth) is the single source of truth for the session: the

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const token = useAppSelector(selectAuthToken);

  const updateUser = useCallback(
    (updatedData) => dispatch(updateUserAction(updatedData)),
    [dispatch],
  );

  // A stable value object: consumers re-render only when the user or token
  // actually changes, not on every provider render.
  const value = useMemo(
    () => ({ user, token, loading: false, logout, updateUser }),
    [user, token, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};
