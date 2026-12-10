import axiosInstance from "./axiosInstance";

// Thin wrappers over the existing notification and realtime endpoints.
// No route or payload shape changes here.

export const notificationApi = {
  list: (params = {}) => axiosInstance.get("/notifications", { params }),

  unreadCount: () => axiosInstance.get("/notifications/unread-count"),

  markRead: (id) => axiosInstance.patch(`/notifications/${id}/read`),

  markAllRead: () => axiosInstance.patch("/notifications/read-all"),

  remove: (id) => axiosInstance.delete(`/notifications/${id}`),

  realtimeToken: () => axiosInstance.post("/realtime/token"),
};

export default notificationApi;
