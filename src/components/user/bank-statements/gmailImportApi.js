import axiosInstance from "../../utils/axiosInstance";

// Gmail import API. The mailbox is read-only: FinTrack asks Google for
// gmail.readonly and never sends mail or changes a label.

export const getGmailStatus = () => axiosInstance.get("/mail-import/gmail/status");

export const getGmailAuthUrl = () =>
  axiosInstance.get("/mail-import/gmail/auth-url");

export const listStatementMails = (days = 30) =>
  axiosInstance.get("/mail-import/gmail/messages", { params: { days } });

export const importMailAttachment = (payload) =>
  axiosInstance.post("/mail-import/gmail/import", payload);

export const disconnectGmail = () =>
  axiosInstance.post("/mail-import/gmail/disconnect");

// Records that the user saved this attachment, so the mail list can mark it.
export const markMailImported = (payload) =>
  axiosInstance.post("/mail-import/gmail/mark-imported", payload);

export const mailImportCode = (error) => error?.response?.data?.code || "";

const BY_CODE = {
  GMAIL_NOT_CONFIGURED:
    "Gmail import is not set up on this server yet. Add GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and GOOGLE_OAUTH_REDIRECT_URL to the backend.",
  GMAIL_NOT_CONNECTED: "Connect Gmail first, then fetch your statement mails.",
  GMAIL_RECONNECT_REQUIRED:
    "Google ended access to this mailbox. Connect Gmail again.",
  GMAIL_FETCH_FAILED: "Google did not answer the mailbox request. Try again.",
  GMAIL_AUTH_FAILED: "Google sign-in did not finish. Connect Gmail again.",
  GMAIL_REVOKE_FAILED:
    "Google did not confirm the access removal. The mailbox is still linked. Click Disconnect again.",
  GMAIL_ATTACHMENT_EMPTY: "That attachment is empty. Try another mail.",
  GMAIL_INVALID_STATE:
    "This sign-in link is old. Start the Gmail connection again.",
  GMAIL_DENIED: "Gmail access was not granted. FinTrack needs read-only access.",
  STATEMENT_TOO_LARGE:
    "That attachment is larger than 5 MB. Download it and upload it in parts.",
  PDF_PASSWORD_REQUIRED:
    "This PDF is password protected. Type the statement password below, then parse the mail again.",
};

/** A short, plain sentence for a failed mail import. */
export const mailImportMessage = (error) => {
  const code = mailImportCode(error);

  if (BY_CODE[code]) return BY_CODE[code];

  if (error?.response?.status === 413) {
    return "That attachment is larger than 5 MB. Download it and upload it in parts.";
  }

  return (
    error?.response?.data?.message ||
    "The mail could not be read. Check the connection and try again."
  );
};

export const isGmailPasswordError = (error) =>
  mailImportCode(error) === "PDF_PASSWORD_REQUIRED";
