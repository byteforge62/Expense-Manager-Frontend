import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { notificationApi } from "../../components/utils/notificationApi";

// Persistent notifications: the list the bell shows, plus the unread badge.
// Live SSE events land in `notificationReceived`; polling uses the same thunks.

const initialState = {
  items: [],
  unreadCount: 0,
  status: "idle",
  error: null,
  liveConnected: false,
  lastFetchedAt: null,
};

const readList = (response) => {
  const payload = response?.data?.data;
  return Array.isArray(payload) ? payload : [];
};

const readCount = (response) => {
  const value = response?.data?.data?.count;
  return Number.isFinite(Number(value)) ? Number(value) : 0;
};

export const fetchNotifications = createAsyncThunk(
  "notifications/fetch",
  async ({ limit = 20 } = {}, { rejectWithValue }) => {
    try {
      const response = await notificationApi.list({ page: 1, limit });
      return readList(response);
    } catch (error) {
      return rejectWithValue(error?.response?.data?.message || "Could not load notifications");
    }
  },
);

export const fetchUnreadCount = createAsyncThunk(
  "notifications/unreadCount",
  async (_, { rejectWithValue }) => {
    try {
      const response = await notificationApi.unreadCount();
      return readCount(response);
    } catch (error) {
      return rejectWithValue(error?.response?.data?.message || "Could not load the unread count");
    }
  },
);

export const markNotificationRead = createAsyncThunk(
  "notifications/markRead",
  async (id, { rejectWithValue }) => {
    try {
      await notificationApi.markRead(id);
      return id;
    } catch (error) {
      return rejectWithValue(error?.response?.data?.message || "Could not mark it as read");
    }
  },
);

export const markAllNotificationsRead = createAsyncThunk(
  "notifications/markAllRead",
  async (_, { rejectWithValue }) => {
    try {
      await notificationApi.markAllRead();
      return true;
    } catch (error) {
      return rejectWithValue(error?.response?.data?.message || "Could not mark all as read");
    }
  },
);

export const removeNotification = createAsyncThunk(
  "notifications/remove",
  async (id, { rejectWithValue }) => {
    try {
      await notificationApi.remove(id);
      return id;
    } catch (error) {
      return rejectWithValue(error?.response?.data?.message || "Could not delete it");
    }
  },
);

const notificationSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    notificationReceived: (state, action) => {
      const incoming = action.payload || {};
      const id = incoming.notificationId || incoming._id || incoming.id;

      if (id && state.items.some((item) => String(item._id) === String(id))) {
        return;
      }

      const item = {
        _id: id || `live-${Date.now()}`,
        type: incoming.type || "system",
        category: incoming.category || "system",
        priority: incoming.priority || "medium",
        title: incoming.title || "New notification",
        message: incoming.message || "",
        data: incoming.data || {},
        createdAt: incoming.at || new Date().toISOString(),
      };

      state.items = [item, ...state.items].slice(0, 50);
      state.unreadCount += 1;
    },

    setLiveConnected: (state, action) => {
      state.liveConnected = Boolean(action.payload);
    },

    clearNotifications: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
        state.lastFetchedAt = Date.now();
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Could not load notifications";
      })
      .addCase(fetchUnreadCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload;
      })
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        const target = state.items.find((item) => String(item._id) === String(action.payload));

        if (target && !target.readAt) {
          target.readAt = new Date().toISOString();
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      })
      .addCase(markAllNotificationsRead.fulfilled, (state) => {
        const now = new Date().toISOString();
        state.items.forEach((item) => {
          if (!item.readAt) item.readAt = now;
        });
        state.unreadCount = 0;
      })
      .addCase(removeNotification.fulfilled, (state, action) => {
        const target = state.items.find((item) => String(item._id) === String(action.payload));

        if (target && !target.readAt) {
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }

        state.items = state.items.filter(
          (item) => String(item._id) !== String(action.payload),
        );
      });
  },
});

export const { notificationReceived, setLiveConnected, clearNotifications } =
  notificationSlice.actions;

export const selectNotifications = (state) => state.notifications.items;
export const selectUnreadCount = (state) => state.notifications.unreadCount;
export const selectNotificationStatus = (state) => state.notifications.status;
export const selectNotificationError = (state) => state.notifications.error;
export const selectLiveConnected = (state) => state.notifications.liveConnected;

export default notificationSlice.reducer;
