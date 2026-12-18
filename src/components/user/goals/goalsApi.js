import axiosInstance from "../../utils/axiosInstance";

export const fetchGoals = async () => {
  const response = await axiosInstance.get("/goals", {
    skipGlobalLoader: true,
  });
  const data = response.data.data;
  return Array.isArray(data?.goals) ? data.goals : [];
};

export const createGoal = async (payload) => {
  const response = await axiosInstance.post("/goals", payload);
  return response.data.data;
};

export const updateGoal = async (id, payload) => {
  const response = await axiosInstance.put(`/goals/${id}`, payload);
  return response.data.data;
};

export const deleteGoal = async (id) => {
  await axiosInstance.delete(`/goals/${id}`);
};

export const formatMoney = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

export const formatDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const errorText = (error) =>
  error.response?.data?.errors?.[0]?.message ||
  error.response?.data?.message ||
  error.message ||
  "The request could not be completed.";
