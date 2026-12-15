import { useCallback, useEffect, useRef, useState } from "react";
import axiosInstance from "../utils/axiosInstance";
import {
  FiAlertCircle,
  FiArrowDown,
  FiCheck,
  FiDownload,
  FiEye,
  FiEyeOff,
  FiFileText,
  FiInfo,
  FiRefreshCw,
} from "react-icons/fi";
import PageIntro from "./PageIntro";

// Reads the server message from either a JSON error or a Blob error body.
const readErrorMessage = async (error, fallback) => {
  const data = error?.response?.data;

  if (data instanceof Blob) {
    try {
      const text = await data.text();
      const parsed = JSON.parse(text);
      if (parsed && typeof parsed.message === "string" && parsed.message) {
        return parsed.message;
      }
    } catch {
      /* non-JSON body: fall through */
    }
  } else if (typeof data === "string" && data.trim()) {
    return data;
  } else if (data && typeof data.message === "string" && data.message) {
    return data.message;
  }

  return error?.message || fallback;
};

const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const formatINR = (value) => {
  const amount = Number(value);
  return money.format(Number.isFinite(amount) ? amount : 0);
};

const formatDay = (value) => {
  if (!value) return "Date not set";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date not set";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const PREVIEW_ROWS = 25;

const pageCard = {
  borderRadius: "14px",
  border: 1,
  borderColor: "divider",
  bgcolor: "background.paper",
};

const includedItems = [
  "Total income and total expenses",
  "Balance (income minus expenses)",
  "Detailed expense records with dates",
  "A note when records pass the PDF limit",
];

const tips = [
  {
    title: "Add records first",
    body: "The report reads your saved income and expenses. Add missing entries before you preview.",
  },
  {
    title: "Preview, then download",
    body: "Check the totals and latest records in the preview. The PDF uses the same data.",
  },
  {
    title: "Totals cover every record",
    body: "The PDF lists up to 1,000 recent expenses. Totals still include all of your records.",
  },
];

const Reports = () => {
  const [preview, setPreview] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");

  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [downloadError, setDownloadError] = useState("");

  const mountedRef = useRef(true);
  const timerRef = useRef(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const loadPreview = useCallback(async () => {
    setPreviewLoading(true);
    setPreviewError("");
    setDownloadError("");

    try {
      const response = await axiosInstance.get("/reports/me/preview");
      const data = response?.data?.data;
      if (!data || typeof data !== "object") {
        throw new Error("The report preview is empty.");
      }
      if (!mountedRef.current) return;
      setPreview(data);
      setPreviewOpen(true);
    } catch (error) {
      if (!mountedRef.current) return;
      setPreviewOpen(true);
      setPreview(null);
      setPreviewError(
        await readErrorMessage(
          error,
          "The report preview could not be loaded. Try again.",
        ),
      );
    } finally {
      if (mountedRef.current) {
        setPreviewLoading(false);
      }
    }
  }, []);

  const togglePreview = () => {
    if (previewOpen) {
      setPreviewOpen(false);
      return;
    }
    if (preview) {
      setPreviewOpen(true);
      return;
    }
    loadPreview();
  };

  const downloadReport = async () => {
    if (downloading) return;

    try {
      setDownloading(true);
      setDownloadError("");

      const response = await axiosInstance.get("/reports/me", {
        responseType: "blob",
      });

      const payload =
        response?.data instanceof Blob
          ? response.data
          : new Blob([response?.data ?? ""], { type: "application/pdf" });

      const url = window.URL.createObjectURL(payload);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "financial-report.pdf");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);

      if (!mountedRef.current) return;
      setDownloaded(true);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        if (mountedRef.current) setDownloaded(false);
      }, 3000);
    } catch (error) {
      if (mountedRef.current) {
        setDownloadError(
          await readErrorMessage(
            error,
            "Unable to download the report. Try again.",
          ),
        );
      }
    } finally {
      if (mountedRef.current) {
        setDownloading(false);
      }
    }
  };

  const expenses = Array.isArray(preview?.expenses) ? preview.expenses : [];
  const shownExpenses = expenses.slice(0, PREVIEW_ROWS);
  const hiddenPreviewRows = Math.max(0, expenses.length - shownExpenses.length);
  const totalCount = Number(preview?.expenseCount) || expenses.length;
  const balanceNegative = Number(preview?.balance) < 0;

  return (
    <div className="space-y-5 pb-8 text-[var(--text-primary)]">
      <PageIntro
        title="Reports"
        description="Download a PDF summary of your financial activity"
        action={
          <button
            type="button"
            onClick={togglePreview}
            disabled={previewLoading}
            aria-expanded={previewOpen}
            className="inline-flex items-center gap-2 rounded-[10px] bg-[var(--primary)] px-3.5 py-2 text-xs font-semibold text-[var(--primary-foreground)] transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-70"
          >
            {previewLoading ? (
              <>
                <FiRefreshCw size={14} className="animate-spin" /> Preparing…
              </>
            ) : previewOpen ? (
              <>
                <FiEyeOff size={14} /> Hide preview
              </>
            ) : (
              <>
                <FiEye size={14} /> Preview report
              </>
            )}
          </button>
        }
      />

      {/* ── Desk: what the file holds, its limits, and how to use it ── */}
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <section
          aria-labelledby="report-file-heading"
          style={pageCard}
          className="flex flex-col p-4 sm:p-5"
        >
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-[10px] border border-[var(--border)] bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-[var(--primary)]">
              <FiFileText size={16} />
            </span>
            <div className="min-w-0">
              <h2
                id="report-file-heading"
                className="font-[var(--font-display)] text-base font-bold tracking-tight"
              >
                Financial report
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                One PDF built from your saved income and expenses. Preview it
                first, check the figures, then download.
              </p>
            </div>
          </div>

          <div className="mt-5 border-t border-dashed border-[var(--border)] pt-4">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[var(--text-muted)]">
              What the PDF includes
            </p>
            <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
              {includedItems.map((item) => (
                <li key={item} className="flex items-start gap-2 text-xs leading-snug">
                  <span className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--positive)_14%,transparent)] text-[var(--positive)]">
                    <FiCheck size={10} strokeWidth={3} />
                  </span>
                  <span className="min-w-0 text-[var(--text-secondary)]">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-[10px] border border-[color-mix(in_srgb,var(--primary)_18%,transparent)] bg-[color-mix(in_srgb,var(--primary)_5%,transparent)] px-3 py-2.5 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
            <FiInfo size={13} className="mt-0.5 flex-shrink-0 text-[var(--primary)]" />
            <span>
              The report is private to your account. It has no charts or budget
              sections, only the totals and expense records listed here.
            </span>
          </div>
        </section>

        <section
          aria-labelledby="report-tips-heading"
          style={pageCard}
          className="p-4 sm:p-5"
        >
          <div className="flex items-baseline justify-between gap-3">
            <h2
              id="report-tips-heading"
              className="font-[var(--font-display)] text-base font-bold tracking-tight"
            >
              Report tips
            </h2>
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[var(--text-muted)]">
              Read first
            </span>
          </div>

          <ol className="mt-4 space-y-0">
            {tips.map((tip, index) => (
              <li
                key={tip.title}
                className={`flex items-start gap-3 py-3 ${
                  index > 0 ? "border-t border-[var(--border)]" : ""
                }`}
              >
                <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[10px] font-bold tabular-nums text-[var(--text-secondary)]">
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold">{tip.title}</p>
                  <p className="mt-0.5 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
                    {tip.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* ── Live preview sheet ── */}
      {previewOpen && (
        <section
          aria-label="Report preview"
          aria-busy={previewLoading}
          className="overflow-hidden rounded-[16px] border border-[var(--border)] bg-[var(--surface-primary)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 sm:px-5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-[9px] border border-[var(--border)] bg-[var(--surface-primary)] text-[var(--primary)]">
                <FiFileText size={14} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold">
                  Report preview
                </p>
                <p className="truncate text-[11px] text-[var(--text-secondary)]">
                  {preview?.generatedAt
                    ? `Prepared ${formatDay(preview.generatedAt)}`
                    : "The same data the PDF uses"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {preview && (
                <button
                  type="button"
                  onClick={downloadReport}
                  disabled={downloading}
                  className="inline-flex items-center gap-2 rounded-[10px] bg-[var(--primary)] px-3.5 py-2 text-xs font-semibold text-[var(--primary-foreground)] transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-70"
                >
                  {downloading ? (
                    <>
                      <FiRefreshCw size={13} className="animate-spin" /> Preparing PDF…
                    </>
                  ) : downloaded ? (
                    <>
                      <FiCheck size={14} /> Downloaded
                    </>
                  ) : (
                    <>
                      <FiDownload size={13} /> Download PDF
                    </>
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--border)] bg-[var(--surface-primary)] px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-tertiary)]"
              >
                Close
              </button>
            </div>
          </div>

          {downloadError && (
            <div
              role="alert"
              className="flex items-start gap-2 border-b border-[color-mix(in_srgb,var(--negative)_24%,transparent)] bg-[color-mix(in_srgb,var(--negative)_7%,transparent)] px-4 py-3 text-xs text-[var(--negative)] sm:px-5"
            >
              <FiAlertCircle size={14} className="mt-0.5 flex-shrink-0" />
              <span>{downloadError}</span>
            </div>
          )}

          {previewLoading && (
            <div className="space-y-3 p-4 sm:p-5" aria-live="polite">
              <p className="text-xs text-[var(--text-secondary)]">
                Reading your records…
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-16 animate-pulse rounded-[12px] border border-[var(--border)] bg-[var(--surface-secondary)]"
                  />
                ))}
              </div>
              <div className="h-40 animate-pulse rounded-[12px] border border-[var(--border)] bg-[var(--surface-secondary)]" />
            </div>
          )}

          {!previewLoading && previewError && (
            <div
              role="alert"
              className="flex flex-col items-start gap-3 p-4 sm:p-5"
            >
              <div className="flex items-start gap-2.5">
                <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-[9px] bg-[color-mix(in_srgb,var(--negative)_10%,transparent)] text-[var(--negative)]">
                  <FiAlertCircle size={15} />
                </span>
                <div>
                  <p className="text-sm font-semibold">
                    Report preview unavailable
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {previewError}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={loadPreview}
                  className="inline-flex items-center gap-1.5 rounded-[10px] bg-[var(--primary)] px-3 py-1.5 text-xs font-semibold text-[var(--primary-foreground)] hover:opacity-90"
                >
                  <FiRefreshCw size={12} /> Try again
                </button>
                <span className="text-[11px] text-[var(--text-muted)]">
                  If your ledger is empty, add income or an expense first.
                </span>
              </div>
            </div>
          )}

          {!previewLoading && !previewError && preview && (
            <div className="p-4 sm:p-5">
              {/* Totals strip */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div className="rounded-[12px] border border-[var(--border)] bg-[var(--surface-secondary)] px-3.5 py-3">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                    Total income
                  </p>
                  <p className="mt-1 font-[var(--font-display)] text-lg font-bold tabular-nums text-[var(--positive)]">
                    {formatINR(preview.totalIncome)}
                  </p>
                </div>
                <div className="rounded-[12px] border border-[var(--border)] bg-[var(--surface-secondary)] px-3.5 py-3">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                    Total expenses
                  </p>
                  <p className="mt-1 font-[var(--font-display)] text-lg font-bold tabular-nums text-[var(--negative)]">
                    {formatINR(preview.totalExpense)}
                  </p>
                </div>
                <div className="rounded-[12px] border border-[var(--border)] bg-[var(--surface-secondary)] px-3.5 py-3">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                    Balance
                  </p>
                  <p
                    className="mt-1 font-[var(--font-display)] text-lg font-bold tabular-nums"
                    style={{
                      color: balanceNegative
                        ? "var(--negative)"
                        : "var(--text-primary)",
                    }}
                  >
                    {formatINR(preview.balance)}
                  </p>
                </div>
              </div>

              {/* Records */}
              <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-[var(--font-display)] text-sm font-bold">
                  Detailed expenses
                </h3>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  {expenses.length === 0
                    ? "No expense records"
                    : `Showing ${shownExpenses.length} of ${expenses.length} records${
                        totalCount > expenses.length
                          ? ` · ${totalCount} total in your ledger`
                          : ""
                      }`}
                </p>
              </div>

              {expenses.length === 0 ? (
                <p className="mt-2 rounded-[12px] border border-dashed border-[var(--border)] px-4 py-6 text-center text-xs text-[var(--text-secondary)]">
                  Your ledger has income but no expenses yet. The PDF will list
                  the totals only.
                </p>
              ) : (
                <ul className="mt-2 divide-y divide-[var(--border)] rounded-[12px] border border-[var(--border)]">
                  {shownExpenses.map((expense) => (
                    <li
                      key={expense.id}
                      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 px-3 py-2.5 sm:grid-cols-[minmax(0,1fr)_110px_120px]"
                    >
                      <span className="truncate text-xs font-medium">
                        {expense.description || "Expense"}
                      </span>
                      <span className="order-3 col-start-1 text-[11px] text-[var(--text-muted)] sm:order-none sm:col-start-2 sm:text-right">
                        {formatDay(expense.date)}
                      </span>
                      <span className="text-right text-xs font-semibold tabular-nums">
                        {formatINR(expense.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              {(hiddenPreviewRows > 0 || totalCount > expenses.length) && (
                <p className="mt-2.5 flex items-start gap-1.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  <FiArrowDown size={12} className="mt-0.5 flex-shrink-0" />
                  <span>
                    {hiddenPreviewRows > 0
                      ? `The preview shows the newest ${shownExpenses.length} records. `
                      : ""}
                    The PDF lists up to {preview.detailLimit || 1000} recent
                    expenses
                    {totalCount > expenses.length
                      ? ` of ${totalCount} in total`
                      : ""}
                    . Totals above cover every record.
                  </span>
                </p>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
};

export default Reports;
export { Reports };
