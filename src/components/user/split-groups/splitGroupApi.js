import axiosInstance from "../../utils/axiosInstance";

// Thin wrappers over /api/split-groups. No other module is touched.

export const splitGroupApi = {
  list: () => axiosInstance.get("/split-groups"),

  detail: (groupId) => axiosInstance.get(`/split-groups/${groupId}`),

  create: (payload) => axiosInstance.post("/split-groups", payload),

  join: (inviteCode) =>
    axiosInstance.post(`/split-groups/join/${encodeURIComponent(inviteCode)}`),

  addExpense: (groupId, payload) =>
    axiosInstance.post(`/split-groups/${groupId}/expenses`, payload),

  deleteExpense: (groupId, expenseId) =>
    axiosInstance.delete(`/split-groups/${groupId}/expenses/${expenseId}`),

  settle: (groupId, payload) =>
    axiosInstance.post(`/split-groups/${groupId}/settle`, payload),
};

export default splitGroupApi;
