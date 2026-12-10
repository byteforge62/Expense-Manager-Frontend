import { useEffect } from "react";
import { Toaster } from "sonner";

import { useTheme } from "../../context/ThemeContext";
import { notify } from "../../utils/notify";
import "../../styles/notifications.css";

// The only toast host in the app. It follows the app theme and owns the
// offline / back-online banner, so no screen has to mount its own container.

const surfaces = {
  light: {
    background: "color-mix(in srgb, #ffffff 88%, transparent)",
    color: "#1e293b",
    border: "1px solid #e2e8f0",
    shadow: "0 18px 40px -20px rgba(15, 23, 42, 0.35)",
  },
  dark: {
    background: "color-mix(in srgb, #111827 88%, transparent)",
    color: "#e2e8f0",
    border: "1px solid rgba(148, 163, 184, 0.18)",
    shadow: "0 24px 50px -24px rgba(0, 0, 0, 0.85)",
  },
};

export const AppToaster = () => {
  const { theme } = useTheme();
  const surface = surfaces[theme] || surfaces.light;

  useEffect(() => {
    const onOffline = () => notify.offline();
    const onOnline = () => notify.online();

    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      notify.offline();
    }

    window.addEventListener("offline", onOffline);
    window.addEventListener("online", onOnline);

    return () => {
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", onOnline);
    };
  }, []);

  return (
    <Toaster
      theme={theme}
      position="top-right"
      offset={16}
      gap={10}
      visibleToasts={4}
      closeButton
      toastOptions={{
        duration: 4200,
        classNames: {
          toast: "ft-toast",
          title: "ft-toast-title",
          description: "ft-toast-desc",
          actionButton: "ft-toast-action",
          closeButton: "ft-toast-close",
        },
        style: {
          background: surface.background,
          color: surface.color,
          border: surface.border,
          boxShadow: surface.shadow,
          backdropFilter: "saturate(140%) blur(14px)",
          WebkitBackdropFilter: "saturate(140%) blur(14px)",
          fontFamily: "inherit",
          fontSize: "13px",
        },
      }}
    />
  );
};

export default AppToaster;
