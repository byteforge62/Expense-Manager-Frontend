import { useCallback, useEffect, useRef, useState } from "react";
import {
  FiCheckCircle,
  FiInbox,
  FiLink2,
  FiMail,
  FiRefreshCw,
  FiXCircle,
} from "react-icons/fi";

import {
  disconnectGmail,
  getGmailAuthUrl,
  getGmailStatus,
  importMailAttachment,
  isGmailPasswordError,
  listStatementMails,
  mailImportCode,
  mailImportMessage,
} from "./gmailImportApi";

// Gmail import card: link a mailbox, list statement mails, parse one PDF.
//
// The file never touches the browser: the server reads the attachment and sends
// back the same preview shape as a manual upload, so the table below the card
// fills the same way.

const formatDate = (isoDate) => {
  if (!isoDate) return "";
  const date = new Date(isoDate);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatSize = (bytes) =>
  bytes ? `${Math.round(bytes / 1024)} KB` : "";

export const GmailImportCard = ({
  step,
  bankName,
  password,
  onPreview,
  onStatusChange,
  importedKeys = [],
  onNavigate = (url) => window.location.assign(url),
}) => {
  const [status, setStatus] = useState(null);
  // The page shows the link state on its switch. The ref keeps the callback
  // out of the load effect, so a new callback cannot refetch the status.
  const statusListener = useRef(onStatusChange);
  const [mails, setMails] = useState([]);
  const [scanned, setScanned] = useState(0);
  const [note, setNote] = useState(null);
  const [busy, setBusy] = useState("");
  const [parsingKey, setParsingKey] = useState("");
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [statusFailed, setStatusFailed] = useState(false);

  const loadStatus = useCallback(async () => {
    try {
      const response = await getGmailStatus();
      const next = response?.data?.data || null;

      setStatus(next);
      setStatusFailed(false);
      statusListener.current?.(next, false);
    } catch (error) {
      setStatus(null);
      setStatusFailed(true);
      statusListener.current?.(null, true);
      setNote({
        tone: "error",
        text: `Could not check the Gmail status. ${mailImportMessage(error)}`,
      });
    }
  }, []);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  // A failed status check can be tried again here, without a page reload.
  const handleRetryStatus = async () => {
    setCheckingStatus(true);
    setNote(null);

    try {
      await loadStatus();
    } finally {
      setCheckingStatus(false);
    }
  };

  const handleConnect = async () => {
    setBusy("connect");
    setNote(null);

    try {
      const response = await getGmailAuthUrl();
      const url = response?.data?.data?.url;

      if (!url) throw new Error("No sign-in link");
      onNavigate(url);
    } catch (error) {
      setNote({ tone: "error", text: mailImportMessage(error) });
    } finally {
      setBusy("");
    }
  };

  const handleDisconnect = async () => {
    setBusy("disconnect");
    setNote(null);

    try {
      await disconnectGmail();
      setMails([]);
      setScanned(0);
      await loadStatus();
      setNote({
        tone: "success",
        text: "Gmail is disconnected. FinTrack removed its access at Google too.",
      });
    } catch (error) {
      setNote({ tone: "error", text: mailImportMessage(error) });
    } finally {
      setBusy("");
    }
  };

  const handleFetch = async () => {
    setBusy("fetch");
    setNote(null);

    try {
      const response = await listStatementMails(30);
      const data = response?.data?.data || {};

      setMails(Array.isArray(data.mails) ? data.mails : []);
      setScanned(Number(data.scanned) || 0);

      if (!data.mails || data.mails.length === 0) {
        setNote({
          tone: "info",
          text: "No statement mail with a PDF was found in the last 30 days.",
        });
      }
    } catch (error) {
      setMails([]);
      setNote({ tone: "error", text: mailImportMessage(error) });

      // The server drops a dead link, so the card must show Connect Gmail
      // and not a mailbox that Google already refused.
      if (mailImportCode(error) === "GMAIL_RECONNECT_REQUIRED") {
        await loadStatus();
      }
    } finally {
      setBusy("");
    }
  };

  const handleParse = async (mail, attachment) => {
    const key = `${mail.messageId}:${attachment.attachmentId}`;

    setParsingKey(key);
    setNote(null);

    try {
      const response = await importMailAttachment({
        messageId: mail.messageId,
        attachmentId: attachment.attachmentId,
        bankName,
        ...(password ? { password } : {}),
      });

      const data = response?.data?.data;

      // The page needs the mail this preview came from, so it can mark the
      // mail as imported after the rows are saved.
      onPreview?.(data, {
        messageId: mail.messageId,
        attachmentId: attachment.attachmentId,
        fileName: attachment.fileName || "",
        rowCount: data?.summary?.rowCount ?? 0,
      });
      setNote({
        tone: "success",
        text: `${attachment.fileName || "The statement"} parsed: ${
          data?.summary?.rowCount ?? 0
        } rows. Review them below.`,
      });
    } catch (error) {
      const hint = error?.response?.data?.commonPatternHint;

      setNote({
        tone: "error",
        text: isGmailPasswordError(error)
          ? `${mailImportMessage(error)}${hint ? ` ${hint}` : ""}`
          : mailImportMessage(error),
      });

      if (mailImportCode(error) === "GMAIL_RECONNECT_REQUIRED") {
        await loadStatus();
      }
    } finally {
      setParsingKey("");
    }
  };

  const configured = Boolean(status?.configured);
  const connected = Boolean(status?.connected);
  const savedKeys = new Set(importedKeys || []);

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          {step ? (
            <span className="mb-1 inline-flex rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary ring-1 ring-primary/20">
              Step {step}
            </span>
          ) : null}
          <h2 className="flex items-center gap-1.5 text-sm font-semibold text-card-foreground">
            <FiInbox size={14} className="text-primary" />
            Fetch from Gmail
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Read-only access. FinTrack looks for bank statement mails with a PDF
            from the last 30 days. It never sends mail.
          </p>
        </div>

        {connected && (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
            <FiMail size={11} />
            {status?.email || "Gmail linked"}
          </span>
        )}
      </div>

      {!configured && status && (
        <p className="mt-3 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] leading-snug text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
          Gmail import is not set up on this server yet. Add the Google keys to
          the backend, then reload this page.
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {!connected ? (
          <button
            type="button"
            onClick={handleConnect}
            disabled={!configured || busy === "connect"}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-0"
          >
            <FiLink2 size={12} />
            {busy === "connect" ? "Opening Google…" : "Connect Gmail"}
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={handleFetch}
              disabled={busy === "fetch"}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-50 sm:min-h-0"
            >
              <FiRefreshCw size={12} className={busy === "fetch" ? "animate-spin" : ""} />
              {busy === "fetch" ? "Checking mail…" : "Check statement mails"}
            </button>
            <button
              type="button"
              onClick={handleDisconnect}
              disabled={busy === "disconnect"}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:border-destructive/40 hover:text-destructive disabled:opacity-50 sm:min-h-0"
            >
              <FiXCircle size={12} />
              Disconnect
            </button>
          </>
        )}
      </div>

      {note && (
        <p
          role="status"
          className={`mt-3 rounded-md border px-2.5 py-1.5 text-[11px] leading-snug ${
            note.tone === "error"
              ? "border-destructive/30 bg-destructive/5 text-destructive"
              : note.tone === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                : "border-border bg-muted/50 text-muted-foreground"
          }`}
        >
          {note.text}
        </p>
      )}

      {statusFailed && (
        <button
          type="button"
          onClick={handleRetryStatus}
          disabled={checkingStatus}
          className="mt-2 inline-flex min-h-10 items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-semibold text-card-foreground hover:border-primary/40 hover:text-primary disabled:opacity-50 sm:min-h-0"
        >
          <FiRefreshCw
            size={12}
            className={checkingStatus ? "animate-spin" : ""}
          />
          {checkingStatus ? "Checking…" : "Try the status check again"}
        </button>
      )}

      {connected && mails.length > 0 && (
        <div className="mt-3 space-y-1.5">
          <p className="text-[11px] text-muted-foreground">
            {mails.length} mail{mails.length === 1 ? "" : "s"} with a PDF, from{" "}
            {scanned} checked.
          </p>

          {mails.map((mail) => (
            <div
              key={mail.messageId}
              className="rounded-lg border border-border bg-muted/30 p-2.5"
            >
              <p className="truncate text-xs font-medium text-card-foreground">
                {mail.subject}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                {mail.fromName || mail.fromEmail} · {formatDate(mail.date)}
              </p>

              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                {mail.attachments.map((attachment) => {
                  const key = `${mail.messageId}:${attachment.attachmentId}`;
                  const done = attachment.imported || savedKeys.has(key);

                  return (
                    <span key={attachment.attachmentId} className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleParse(mail, attachment)}
                        disabled={Boolean(parsingKey)}
                        className="inline-flex min-h-9 items-center gap-1 rounded-md border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-card-foreground hover:border-primary/40 hover:text-primary disabled:opacity-50"
                      >
                        <FiInbox size={10} />
                        {parsingKey === key
                          ? "Parsing…"
                          : `${attachment.fileName} ${formatSize(attachment.size)}`}
                      </button>
                      {done && (
                        <span className="inline-flex items-center gap-0.5 rounded-full border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                          <FiCheckCircle size={9} />
                          Imported
                        </span>
                      )}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default GmailImportCard;
