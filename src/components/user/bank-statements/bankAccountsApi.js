import axiosInstance from "../../utils/axiosInstance";

// Saved bank accounts. The server stores only the last four digits and sends
// them back masked, for example •••• 1234.

export const listBankAccounts = () => axiosInstance.get("/bank-accounts");

export const addBankAccount = (payload) =>
  axiosInstance.post("/bank-accounts", payload);

export const removeBankAccount = (id) =>
  axiosInstance.delete(`/bank-accounts/${id}`);

export const accountErrorMessage = (error) =>
  error?.response?.data?.message || "The account could not be saved.";
