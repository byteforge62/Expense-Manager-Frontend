import axiosInstance, { uploadMultipart } from "../../utils/axiosInstance";

// Bank statement import API. Parsing is a multipart upload that can exceed the
// Vercel 4.5 MB proxy ceiling, so it goes through uploadMultipart.

export const BANKS = [
  "Bank of Baroda",
  "HDFC Bank",
  "ICICI Bank",
  "State Bank of India",
  "Axis Bank",
  "Kotak Mahindra Bank",
  "Punjab National Bank",
  "Canara Bank",
  "Union Bank of India",
  "Other",
];

export const MAX_STATEMENT_BYTES = 5 * 1024 * 1024;
export const CONFIRM_BATCH_SIZE = 100;

export const fetchVault = (bankName) =>
  axiosInstance.get("/bank-statements/vault", { params: { bankName } });

export const saveVaultPassword = (bankName, password) =>
  axiosInstance.put("/bank-statements/vault", { bankName, password });

export const removeVaultPassword = (bankName) =>
  axiosInstance.delete("/bank-statements/vault", { params: { bankName } });

export const parseStatementFile = (formData, size) =>
  uploadMultipart("/bank-statements/parse", formData, { size });

export const confirmStatementRows = (payload) =>
  axiosInstance.post("/bank-statements/confirm", payload);

/** Reads the machine code an import failure carries, if any. */
export const statementErrorCode = (error) =>
  error?.response?.data?.code || "";

export const statementErrorMessage = (error) => {
  const code = statementErrorCode(error);

  if (code === "PDF_PASSWORD_REQUIRED") {
    return "This PDF is password protected. Enter the statement password to unlock it.";
  }

  if (code === "INVALID_PDF_PASSWORD") {
    return "That password did not unlock the PDF. Check the password and try again.";
  }

  if (code === "VAULT_PASSWORD_NOT_FOUND") {
    return "No saved password was found for this bank. Enter the password once.";
  }

  if (code === "NO_TRANSACTIONS_FOUND") {
    return "No transactions were found. Check that this is a Bank of Baroda or standard Indian bank statement.";
  }

  if (code === "UNSUPPORTED_STATEMENT_FILE") {
    return "Upload a CSV or PDF bank statement. CSV must be UTF-8 text, and PDF must be a real PDF file.";
  }

  if (code === "STATEMENT_TOO_LARGE") {
    return "This statement has too many rows. Split the PDF into smaller files and import them one by one.";
  }

  if (error?.response?.status === 413) {
    return "This file is larger than the 5 MB limit. Split the statement and upload it in parts.";
  }

  return (
    error?.response?.data?.message ||
    "The statement could not be parsed. Check the file and try again."
  );
};
