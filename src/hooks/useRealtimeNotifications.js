import { useEffect, useRef } from "react";

import { useAppDispatch } from "../store/hooks";
import {
  fetchNotifications,
  fetchUnreadCount,
  notificationReceived,
  setLiveConnected,
} from "../store/slices/notificationSlice";
import { notificationApi } from "../components/utils/notificationApi";
import { resolveApiBaseUrl } from "../components/utils/axiosInstance";
import { notify } from "../utils/notify";

// Live feed: SSE first, light polling when the stream cannot stay open.
// A proxy that buffers or blocks text/event-stream must never hide alerts.

const POLL_INTERVAL_MS = 60_000;
const RECONNECT_DELAYS_MS = [2_000, 5_000, 10_000, 30_000];

const LIVE_EVENTS = [
  "notification.created",
  "budget.threshold_reached",
  "bill.due_soon",
  "bill.overdue",
  "recurring.executed",
];

export const useRealtimeNotifications = ({ enabled = true } = {}) => {
  const dispatch = useAppDispatch();
  const sourceRef = useRef(null);
  const pollRef = useRef(null);
  const retryRef = useRef(0);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }

    let cancelled = false;

    const refresh = () => {
      dispatch(fetchNotifications());
      dispatch(fetchUnreadCount());
    };

    const startPolling = () => {
      if (pollRef.current) {
        return;
      }

      pollRef.current = setInterval(() => {
        if (typeof document === "undefined" || document.visibilityState === "visible") {
          refresh();
        }
      }, POLL_INTERVAL_MS);
    };

    const stopPolling = () => {
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };

    const handleEvent = (event) => {
      let payload = {};

      try {
        payload = JSON.parse(event.data || "{}");
      } catch {
        payload = {};
      }

      const data = payload.data || payload;

      dispatch(notificationReceived({ ...data, at: payload.at }));

      if (data?.title) {
        notify.info(data.title, data.message, undefined, {
          id: `live-${data.notificationId || data.title}`,
        });
      }
    };

    const scheduleReconnect = (connect) => {
      const delay =
        RECONNECT_DELAYS_MS[Math.min(retryRef.current, RECONNECT_DELAYS_MS.length - 1)];
      retryRef.current += 1;
      timerRef.current = setTimeout(connect, delay);
    };

    const connect = async () => {
      if (cancelled) {
        return;
      }

      if (typeof EventSource === "undefined") {
        startPolling();
        return;
      }

      try {
        const response = await notificationApi.realtimeToken();
        const token = response?.data?.data?.token;

        if (!token) {
          throw new Error("Realtime token missing");
        }

        const url = `${resolveApiBaseUrl()}/realtime/stream?token=${encodeURIComponent(token)}`;
        const source = new EventSource(url, { withCredentials: true });

        sourceRef.current = source;

        source.addEventListener("ready", () => {
          retryRef.current = 0;
          dispatch(setLiveConnected(true));
          stopPolling();
        });

        LIVE_EVENTS.forEach((name) => source.addEventListener(name, handleEvent));

        source.onerror = () => {
          dispatch(setLiveConnected(false));
          source.close();
          sourceRef.current = null;
          startPolling();
          scheduleReconnect(connect);
        };
      } catch {
        dispatch(setLiveConnected(false));
        startPolling();
        scheduleReconnect(connect);
      }
    };

    connect();

    return () => {
      cancelled = true;
      clearTimeout(timerRef.current);
      stopPolling();
      sourceRef.current?.close();
      sourceRef.current = null;
      dispatch(setLiveConnected(false));
    };
  }, [dispatch, enabled]);
};

export default useRealtimeNotifications;
