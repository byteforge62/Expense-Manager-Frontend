import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const LOOPBACK_API_BASE_URL =
  /^(?:https?:\/\/)?(?:localhost|127(?:\.\d{1,3}){3}|0\.0\.0\.0|\[::1\])(?::\d+)?(?:\/|$)/i;

/**
 * Production requests go to /api on the frontend origin and are proxied to the
 * backend, so no build-time API URL is required. An explicit VITE_API_BASE_URL
 * still wins, but on Vercel it must not point at a developer machine, and it
 * bypasses the proxy (and with it first-party cookies), so it is called out.
 *
 * `apply: "build"` keeps `vite` (dev) and `vitest` unaffected.
 */
const checkApiBaseUrlForBuild = () => ({
  name: "check-api-base-url",
  apply: "build",
  configResolved(config) {
    const env = loadEnv(config.mode, config.envDir, "");
    const configured = (env.VITE_API_BASE_URL || env.VITE_API_URL || "").trim();

    if (!configured || !process.env.VERCEL) {
      return;
    }

    if (LOOPBACK_API_BASE_URL.test(configured)) {
      throw new Error(
        `VITE_API_BASE_URL points at ${configured}, which a deployed site cannot reach. ` +
          "Remove it to use the same-origin /api proxy (set BACKEND_URL in the Vercel project), " +
          "or point it at the public backend origin.",
      );
    }

    console.warn(
      "[api-base-url] VITE_API_BASE_URL is set, so the browser calls the backend directly and bypasses the /api proxy. " +
        "Remove it to keep auth cookies first-party.",
    );
  },
});

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [tailwindcss(), react(), checkApiBaseUrlForBuild()],
    server: {
      // Local development keeps the same /api paths the deployed app uses, so
      // auth cookies stay first-party here too.
      proxy: {
        "/api": {
          target: env.VITE_DEV_API_TARGET || "http://localhost:3001",
          changeOrigin: true,
        },
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            const normalizedId = id.replace(/\\/g, "/");
            const modulePath = normalizedId.split("/node_modules/").pop();

            if (!modulePath || modulePath === normalizedId) return;
            if (/^(react|react-dom|scheduler)\//.test(modulePath)) {
              return "react-vendor";
            }
            if (/^(@mui|@emotion)\//.test(modulePath)) {
              return "ui-vendor";
            }
            if (/^(recharts|d3-[^/]+)\//.test(modulePath)) {
              return "chart-vendor";
            }
            if (/^(react-router|react-router-dom|@remix-run)\//.test(modulePath)) {
              return "router-vendor";
            }
            if (/^(@reduxjs|redux|redux-thunk|immer)\//.test(modulePath)) {
              return "state-vendor";
            }
            if (/^(react-icons|lucide-react|@heroicons)\//.test(modulePath)) {
              return "icon-vendor";
            }
          },
        },
      },
    },
    test: {
      environment: "jsdom",
      globals: true,
      setupFiles: "./src/test/setup.js",
      pool: "forks",
      // MUI dialogs and the charting pages mount a large module graph; on a
      // slower machine the default 5s per-test budget is not enough.
      testTimeout: 20000,
    },
  };
});
