import axiosInstance, { uploadMultipart } from "../../utils/axiosInstance";

// Bank statement import API. Parsing is a multipart upload that can exceed the
// Vercel 4.5 MB proxy ceiling, so it goes through uploadMultipart.

export const AUTO_DETECT_BANK = "Auto-Detect / Other Indian Bank";

export const BANKS = [
  "Bank of Baroda",
  "State Bank of India",
  "HDFC Bank",
  "ICICI Bank",
  "Axis Bank",
  "Kotak Mahindra Bank",
  "Punjab National Bank",
  "Union Bank of India",
  "Canara Bank",
  "Yes Bank",
  AUTO_DETECT_BANK,
];

// Mirrors the backend bank profiles so the hint appears before any upload.
export const BANK_PASSWORD_HINTS = {
  "Bank of Baroda":
    "BoB usually uses the first 4 letters of your name in CAPS + DDMM (for example RAHU0104), or your Customer ID.",
  "State Bank of India":
    "SBI usually uses the last 4 digits of your mobile number + DDMM, or your date of birth as DDMMYYYY.",
  "HDFC Bank":
    "HDFC usually uses your Customer ID, or the first 4 letters of your name + DDMM.",
  "ICICI Bank":
    "ICICI usually uses the first 4 letters of your name + DDMM, or your date of birth.",
  "Axis Bank":
    "Axis usually uses the first 4 letters of your name + DDMM, or your Customer ID.",
  "Kotak Mahindra Bank":
    "Kotak usually uses your CRN (Customer Reference Number), or the first 4 letters of your name + DDMM.",
  "Punjab National Bank":
    "PNB usually uses the first 4 letters of your name + DDMM, or your Customer ID.",
  "Union Bank of India":
    "Union Bank usually uses the first 4 letters of your name + DDMM, or your Customer ID.",
  "Canara Bank":
    "Canara Bank usually uses the first 4 letters of your name + DDMM, or your Customer ID.",
  "Yes Bank":
    "Yes Bank usually uses the first 4 letters of your name + DDMM, or your Customer ID.",
  [AUTO_DETECT_BANK]:
    "Common formats: first 4 letters of your name + DDMM, date of birth as DDMMYYYY, last 4 digits of your account or mobile, or your Customer ID.",
};

export const MAX_STATEMENT_BYTES = 5 * 1024 * 1024;
export const CONFIRM_BATCH_SIZE = 100;

export const bankPasswordHint = (bankName) =>
  BANK_PASSWORD_HINTS[bankName] || BANK_PASSWORD_HINTS[AUTO_DETECT_BANK];

/** Every saved bank vault for this user. Never a password. */
export const fetchVaults = () => axiosInstance.get("/bank-statements/vault");

export const saveVaultPassword = (bankName, password, passwordHint) =>
  axiosInstance.put("/bank-statements/vault", {
    bankName,
    password,
    ...(passwordHint ? { passwordHint } : {}),
  });

export const removeVaultPassword = (bankName) =>
  axiosInstance.delete(
    `/bank-statements/vault/${encodeURIComponent(bankName)}`,
  );

export const parseStatementFile = (formData, size) =>
  uploadMultipart("/bank-statements/parse", formData, { size });

export const confirmStatementRows = (payload) =>
  axiosInstance.post("/bank-statements/confirm", payload);

/** Saved statement rows, newest first, with a total per saved account. */
export const fetchImportedRows = (params) =>
  axiosInstance.get("/bank-statements/imports", { params });

/** Names one saved account on the saved rows that have none. */
export const assignStatementAccount = (accountID, params) =>
  axiosInstance.patch("/bank-statements/imports/account", { accountID }, { params });

/** Names one saved account on one saved row. */
export const assignRowAccount = (rowID, accountID) =>
  axiosInstance.patch(`/bank-statements/imports/${rowID}/account`, {
    accountID,
  });

/** Reads the machine code an import failure carries, if any. */
export const statementErrorCode = (error) =>
  error?.response?.data?.code || "";

/** The bank's typical password format, when the backend sent one. */
export const statementPatternHint = (error) =>
  error?.response?.data?.commonPatternHint || "";

/** Names the chosen file in an upload failure, when the page sent one. */
const fileLabel = (file) => {
  const name = String(file?.name || "").trim();

  return name ? `"${name}"` : "The file";
};

export const statementErrorMessage = (error, file) => {
  const code = statementErrorCode(error);
  const data = error?.response?.data || {};

  // An upload that the server could not read is the one failure the user can
  // fix alone, so name the file and quote the server code.
  if (code === "STATEMENT_FILE_REQUIRED") {
    return `${fileLabel(file)} did not reach the server, so nothing was parsed. Server code: STATEMENT_FILE_REQUIRED. Choose the file again and retry.`;
  }

  if (code === "UNSUPPORTED_STATEMENT_FILE") {
    return `${fileLabel(file)} was rejected as an unsupported file. Server code: UNSUPPORTED_STATEMENT_FILE. Use a CSV or a real PDF.`;
  }

  if (code === "PDF_PASSWORD_REQUIRED") {
    if (data.reason === "INVALID_PASSWORD") {
      return "That password did not unlock the PDF. Try another format for this bank.";
    }

    return "This PDF is password protected. Enter the statement password to unlock it.";
  }

  if (code === "INVALID_PDF_PASSWORD") {
    return "That password did not unlock the PDF. Check the password and try again.";
  }

  if (code === "NO_TRANSACTIONS_FOUND") {
    return "No transactions were found. Check that this is a Bank of Baroda or standard Indian bank statement.";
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
