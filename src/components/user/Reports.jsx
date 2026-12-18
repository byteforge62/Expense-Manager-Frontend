import { useCallback, useEffect, useRef, useState } from "react";
import axiosInstance from "../utils/axiosInstance";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  FiAlertCircle,
  FiCheck,
  FiDownload,
  FiEye,
  FiEyeOff,
  FiFileText,
  FiInfo,
  FiRefreshCw,
  FiShield,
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

const formatPercent = (value, digits = 1) => {
  const amount = Number(value);
  return Number.isFinite(amount) ? `${amount.toFixed(digits)}%` : "N/A";
};

const riskTone = (level) => {
  if (level === "low") return "var(--positive)";
  if (level === "medium") return "var(--warning)";
  if (level === "high") return "var(--negative)";
  return "var(--text-muted)";
};

const factorTone = (level) => {
  if (level === "high") return "var(--negative)";
  if (level === "medium") return "var(--warning)";
  if (level === "low") return "var(--positive)";
  return "var(--primary)";
};

const goalTone = (status) => {
  if (status === "on-track" || status === "achieved") return "var(--positive)";
  if (status === "behind") return "var(--warning)";
  if (status === "at-risk") return "var(--negative)";
  return "var(--text-muted)";
};

const pageCard = {
  borderRadius: "14px",
  border: 1,
  borderColor: "divider",
  bgcolor: "background.paper",
};

const includedItems = [
  "Totals, balance and savings rate",
  "12-month income and expense graph",
  "Health score plus a detailed risk register with actions",
  "Market risk from your investment portfolio and indices",
  "Cash-flow outlook with projected income, expenses and negative balance risks",
  "Progress on your saved goals with tips to improve each target",
  "Budget use, unpaid bills, unusual activity and next steps",
];

const tips = [
  {
    title: "Read the risk level first",
    body: "The score and risk factors show where money is tight before you look at single records.",
  },
  {
    title: "Use the graphs to spot change",
    body: "Compare income with expenses over 12 months. The balance line shows if savings grow or fall.",
  },
  {
    title: "Preview, then download",
    body: "The preview and the PDF use the same analysed report, built from your latest records.",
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

  const summary = preview?.summary || {};
  const health = preview?.health || {};
  const monthly = Array.isArray(preview?.monthly) ? preview.monthly : [];
  const categories = Array.isArray(preview?.categories) ? preview.categories : [];
  const incomeSources = Array.isArray(preview?.incomeSources)
    ? preview.incomeSources
    : [];
  const budgets = Array.isArray(preview?.budgets) ? preview.budgets : [];
  const obligations = preview?.obligations || {};
  const anomalies = Array.isArray(preview?.anomalies) ? preview.anomalies : [];
  const recommendations = Array.isArray(preview?.recommendations)
    ? preview.recommendations
    : [];
  const reportTips = Array.isArray(preview?.tips) ? preview.tips : [];
  const records = preview?.records || {};
  const latestRecords = Array.isArray(records.latest) ? records.latest : [];
  const factors = Array.isArray(health.factors) ? health.factors : [];
  const riskRegister = Array.isArray(preview?.riskRegister)
    ? preview.riskRegister
    : [];
  const marketRisk = preview?.marketRisk || null;
  const cashFlowOutlook = preview?.cashFlowOutlook || null;
  const outlookExpected = cashFlowOutlook?.expected || {};
  const outlookMonthly = Array.isArray(cashFlowOutlook?.monthly)
    ? cashFlowOutlook.monthly
    : [];
  const outlookRisks = Array.isArray(cashFlowOutlook?.risks)
    ? cashFlowOutlook.risks
    : [];
  const marketPortfolio = marketRisk?.portfolio || {};
  const marketIndices = Array.isArray(marketRisk?.indices) ? marketRisk.indices : [];
  const goals = Array.isArray(preview?.goals) ? preview.goals : [];
  const confidence = preview?.confidence || null;

  const balanceNegative = Number(summary.balance) < 0;
  const maxCategory = Math.max(1, ...categories.map((item) => Number(item.amount) || 0));

  return (
    <div className="space-y-5 pb-8 text-[var(--text-primary)]">
      <PageIntro
        title="Reports"
        description="A full financial report with graphs, risk checks and tips"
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
                <FiRefreshCw size={14} className="animate-spin" /> Analysing…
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

      {/* ── Desk: what the engine adds, and how to read it ── */}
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
                Not a copy of your ledger. The report engine analyses your
                records and builds one PDF with graphs, risk checks and clear
                next steps.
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
              The report is private to your account. It reads your income,
              expenses, budgets, bills, recurring plans and saved goals each
              time you preview it.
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

      {/* ── Live report preview ── */}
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
                <p className="truncate text-xs font-semibold">Report preview</p>
                <p className="truncate text-[11px] text-[var(--text-secondary)]">
                  {preview?.generatedAt
                    ? `Analysed ${formatDay(preview.generatedAt)}`
                    : "The same report the PDF uses"}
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
                Analysing your income, spending, budgets and risk…
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {[1, 2, 3, 4].map((item) => (
                  <div
                    key={item}
                    className="h-16 animate-pulse rounded-[12px] border border-[var(--border)] bg-[var(--surface-secondary)]"
                  />
                ))}
              </div>
              <div className="h-56 animate-pulse rounded-[12px] border border-[var(--border)] bg-[var(--surface-secondary)]" />
            </div>
          )}

          {!previewLoading && previewError && (
            <div role="alert" className="flex flex-col items-start gap-3 p-4 sm:p-5">
              <div className="flex items-start gap-2.5">
                <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-[9px] bg-[color-mix(in_srgb,var(--negative)_10%,transparent)] text-[var(--negative)]">
                  <FiAlertCircle size={15} />
                </span>
                <div>
                  <p className="text-sm font-semibold">Report preview unavailable</p>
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
            <div className="space-y-5 p-4 sm:p-5">
              {/* Totals */}
              <div className="grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-[12px] border border-[var(--border)] bg-[var(--surface-secondary)] px-3.5 py-3">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                    Total income
                  </p>
                  <p className="mt-1 font-[var(--font-display)] text-lg font-bold tabular-nums text-[var(--positive)]">
                    {formatINR(summary.totalIncome)}
                  </p>
                  <p className="mt-0.5 text-[10.5px] text-[var(--text-muted)]">
                    {Number(summary.incomeCount) || 0} records
                  </p>
                </div>
                <div className="rounded-[12px] border border-[var(--border)] bg-[var(--surface-secondary)] px-3.5 py-3">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                    Total expenses
                  </p>
                  <p className="mt-1 font-[var(--font-display)] text-lg font-bold tabular-nums text-[var(--negative)]">
                    {formatINR(summary.totalExpense)}
                  </p>
                  <p className="mt-0.5 text-[10.5px] text-[var(--text-muted)]">
                    {Number(summary.expenseCount) || 0} records
                  </p>
                </div>
                <div className="rounded-[12px] border border-[var(--border)] bg-[var(--surface-secondary)] px-3.5 py-3">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                    Balance
                  </p>
                  <p
                    className="mt-1 font-[var(--font-display)] text-lg font-bold tabular-nums"
                    style={{
                      color: balanceNegative ? "var(--negative)" : "var(--text-primary)",
                    }}
                  >
                    {formatINR(summary.balance)}
                  </p>
                  <p className="mt-0.5 text-[10.5px] text-[var(--text-muted)]">
                    Income minus expenses
                  </p>
                </div>
                <div className="rounded-[12px] border border-[var(--border)] bg-[var(--surface-secondary)] px-3.5 py-3">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                    Savings rate
                  </p>
                  <p className="mt-1 font-[var(--font-display)] text-lg font-bold tabular-nums text-[var(--primary)]">
                    {summary.savingsRate === null || summary.savingsRate === undefined
                      ? "N/A"
                      : formatPercent(summary.savingsRate)}
                  </p>
                  <p className="mt-0.5 text-[10.5px] text-[var(--text-muted)]">
                    Avg spend {formatINR(summary.avgMonthlyExpense)} / month
                  </p>
                </div>
              </div>

              {/* Health and risk */}
              <div className="grid gap-3 lg:grid-cols-[minmax(0,260px)_minmax(0,1fr)]">
                <div className="rounded-[12px] border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                      Health and risk
                    </p>
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide"
                      style={{
                        color: riskTone(health.riskLevel),
                        background: `color-mix(in srgb, ${riskTone(health.riskLevel)} 12%, transparent)`,
                      }}
                    >
                      <FiShield size={10} /> {health.riskLevel || "unknown"} risk
                    </span>
                  </div>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="font-[var(--font-display)] text-4xl font-bold tabular-nums">
                      {Number.isFinite(Number(health.score)) ? Math.round(Number(health.score)) : "—"}
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">/ 100</span>
                  </div>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
                    {health.riskSummary || "Risk is based on your income, expenses and budgets."}
                  </p>
                  {Array.isArray(health.components) && health.components.length > 0 && (
                    <div className="mt-3 space-y-1.5 border-t border-dashed border-[var(--border)] pt-3">
                      {health.components.slice(0, 4).map((component) => (
                        <div key={component.name} className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="truncate text-[var(--text-secondary)]">
                            {component.name}
                          </span>
                          <span className="font-semibold tabular-nums">
                            {Math.round(Number(component.score) || 0)}%
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-[12px] border border-[var(--border)] p-4">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                    Risk factors
                  </p>
                  {factors.length === 0 ? (
                    <p className="mt-2 text-xs text-[var(--text-secondary)]">
                      No risk factors were found for this period.
                    </p>
                  ) : (
                    <ul className="mt-2.5 space-y-2.5">
                      {factors.map((factor) => (
                        <li key={factor.title} className="flex items-start gap-2.5">
                          <span
                            className="mt-1 h-2 w-2 flex-shrink-0 rounded-full"
                            style={{ background: factorTone(factor.level) }}
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold">{factor.title}</p>
                            {factor.detail && (
                              <p className="mt-0.5 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
                                {factor.detail}
                              </p>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Detailed risk register */}
              {riskRegister.length > 0 && (
                <div className="min-w-0 rounded-[12px] border border-[var(--border)] p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-[var(--font-display)] text-sm font-bold">
                      Detailed risk register
                    </p>
                    <span className="text-[11px] text-[var(--text-secondary)]">
                      {riskRegister.length} finding{riskRegister.length === 1 ? "" : "s"} with evidence and actions
                    </span>
                  </div>
                  <ul className="mt-3 grid gap-2.5 lg:grid-cols-2">
                    {riskRegister.map((risk) => (
                      <li
                        key={risk.id || risk.title}
                        className="rounded-[10px] border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5"
                      >
                        <div className="flex items-start gap-2.5">
                          <span
                            className="mt-1 h-2 w-2 flex-shrink-0 rounded-full"
                            style={{ background: factorTone(risk.level) }}
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <p className="text-xs font-semibold">{risk.title}</p>
                              <span
                                className="text-[10px] font-bold uppercase tracking-wide"
                                style={{ color: factorTone(risk.level) }}
                              >
                                {risk.level}
                              </span>
                            </div>
                            {risk.evidence && (
                              <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
                                {risk.evidence}
                              </p>
                            )}
                            {risk.impact && (
                              <p className="mt-1 text-[11px] font-medium">{risk.impact}</p>
                            )}
                            {risk.action && (
                              <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                                <span className="font-semibold text-[var(--text-primary)]">Action: </span>
                                {risk.action}
                              </p>
                            )}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Charts */}
              <div className="grid gap-3 xl:grid-cols-2">
                <div className="min-w-0 rounded-[12px] border border-[var(--border)] p-4">
                  <p className="font-[var(--font-display)] text-sm font-bold">
                    Monthly cash flow
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                    Income and expenses over the last 12 months
                  </p>
                  <div className="mt-3 h-56 w-full [&_.recharts-wrapper]:!w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthly} margin={{ top: 4, right: 4, left: -18, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 7" stroke="var(--border)" vertical={false} />
                        <XAxis dataKey="label" tick={{ fontSize: 10, fill: "var(--text-muted)" }} tickLine={false} axisLine={false} />
                        <YAxis tick={{ fontSize: 10, fill: "var(--text-muted)" }} tickLine={false} axisLine={false} tickFormatter={(v) => (Math.abs(v) >= 1000 ? `${Math.round(v / 1000)}k` : v)} />
                        <Tooltip formatter={(value) => formatINR(value)} contentStyle={{ fontSize: 11, borderRadius: 10 }} />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Bar dataKey="income" name="Income" fill="var(--positive)" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="expense" name="Expenses" fill="var(--negative)" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="min-w-0 rounded-[12px] border border-[var(--border)] p-4">
                  <p className="font-[var(--font-display)] text-sm font-bold">
                    Balance trend
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                    Running income minus expenses over 12 months
                  </p>
                  <div className="mt-3 h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={monthly} margin={{ top: 4, right: 4, left: -18, bottom: 0 }}>
                        <defs>
                          <linearGradient id="reportBalanceFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.28} />
                            <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 7" stroke="var(--border)" vertical={false} />
                        <XAxis dataKey="label" tick={{ fontSize: 10, fill: "var(--text-muted)" }} tickLine={false} axisLine={false} />
                        <YAxis tick={{ fontSize: 10, fill: "var(--text-muted)" }} tickLine={false} axisLine={false} tickFormatter={(v) => (Math.abs(v) >= 1000 ? `${Math.round(v / 1000)}k` : v)} />
                        <Tooltip formatter={(value) => formatINR(value)} contentStyle={{ fontSize: 11, borderRadius: 10 }} />
                        <Area type="monotone" dataKey="cumulative" name="Balance" stroke="var(--primary)" strokeWidth={2} fill="url(#reportBalanceFill)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="grid gap-3 xl:grid-cols-2">
                <div className="min-w-0 rounded-[12px] border border-[var(--border)] p-4">
                  <p className="font-[var(--font-display)] text-sm font-bold">
                    Spending by category
                  </p>
                  {categories.length === 0 ? (
                    <p className="mt-2 text-xs text-[var(--text-secondary)]">
                      No categorised expenses are available.
                    </p>
                  ) : (
                    <ul className="mt-3 space-y-2.5">
                      {categories.map((category) => (
                        <li key={category.name}>
                          <div className="flex items-baseline justify-between gap-2 text-[11.5px]">
                            <span className="truncate font-medium">{category.name}</span>
                            <span className="flex-shrink-0 tabular-nums text-[var(--text-secondary)]">
                              {formatINR(category.amount)} · {formatPercent(category.share, 1)}
                            </span>
                          </div>
                          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--surface-tertiary)]">
                            <div
                              className="h-full rounded-full bg-[var(--primary)]"
                              style={{
                                width: `${Math.max(3, ((Number(category.amount) || 0) / maxCategory) * 100)}%`,
                              }}
                            />
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}

                  {incomeSources.length > 0 && (
                    <>
                      <p className="mt-5 border-t border-dashed border-[var(--border)] pt-3 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                        Income sources
                      </p>
                      <ul className="mt-2 space-y-1.5">
                        {incomeSources.slice(0, 4).map((source) => (
                          <li key={source.name} className="flex items-baseline justify-between gap-2 text-[11.5px]">
                            <span className="truncate font-medium">{source.name}</span>
                            <span className="flex-shrink-0 tabular-nums text-[var(--text-secondary)]">
                              {formatINR(source.amount)} · {formatPercent(source.share, 1)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>

                <div className="min-w-0 rounded-[12px] border border-[var(--border)] p-4">
                  <p className="font-[var(--font-display)] text-sm font-bold">
                    Budget use
                  </p>
                  {budgets.length === 0 ? (
                    <p className="mt-2 text-xs text-[var(--text-secondary)]">
                      No budgets are set for this period.
                    </p>
                  ) : (
                    <ul className="mt-3 space-y-2.5">
                      {budgets.slice(0, 6).map((budget) => {
                        const tone =
                          budget.status === "over"
                            ? "var(--negative)"
                            : budget.status === "watch"
                              ? "var(--warning)"
                              : "var(--positive)";
                        return (
                          <li key={budget.category}>
                            <div className="flex items-baseline justify-between gap-2 text-[11.5px]">
                              <span className="truncate font-medium">{budget.category}</span>
                              <span className="flex-shrink-0 tabular-nums text-[var(--text-secondary)]">
                                {formatINR(budget.spending)} / {formatINR(budget.budget)}
                              </span>
                            </div>
                            <div className="mt-1 flex items-center gap-2">
                              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--surface-tertiary)]">
                                <div
                                  className="h-full rounded-full"
                                  style={{
                                    width: `${Math.max(3, Math.min(100, Number(budget.utilizationPct) || 0))}%`,
                                    background: tone,
                                  }}
                                />
                              </div>
                              <span className="w-11 text-right text-[10.5px] font-semibold tabular-nums" style={{ color: tone }}>
                                {formatPercent(budget.utilizationPct, 0)}
                              </span>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  <p className="mt-5 border-t border-dashed border-[var(--border)] pt-3 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                    Obligations
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-[11px]">
                    <div className="rounded-[9px] bg-[var(--surface-secondary)] px-2.5 py-2">
                      <span className="block text-[10px] text-[var(--text-muted)]">Unpaid bills</span>
                      <span className="font-semibold tabular-nums">
                        {Number(obligations.pendingBillsCount) || 0} · {formatINR(obligations.pendingBillsTotal)}
                      </span>
                    </div>
                    <div className="rounded-[9px] bg-[var(--surface-secondary)] px-2.5 py-2">
                      <span className="block text-[10px] text-[var(--text-muted)]">Recurring / month</span>
                      <span className="font-semibold tabular-nums text-[var(--negative)]">
                        {formatINR(obligations.recurringMonthlyExpense)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Anomalies and recommendations */}
              <div className="grid gap-3 xl:grid-cols-2">
                <div className="min-w-0 rounded-[12px] border border-[var(--border)] p-4">
                  <p className="font-[var(--font-display)] text-sm font-bold">
                    Unusual activity
                  </p>
                  {anomalies.length === 0 ? (
                    <p className="mt-2 text-xs text-[var(--text-secondary)]">
                      No unusual spending was detected in this period.
                    </p>
                  ) : (
                    <ul className="mt-2.5 space-y-2">
                      {anomalies.map((anomaly, index) => (
                        <li
                          key={`${anomaly.title}-${index}`}
                          className="rounded-[10px] border px-3 py-2.5"
                          style={{
                            borderColor:
                              String(anomaly.severity).toLowerCase() === "high"
                                ? "color-mix(in srgb, var(--negative) 26%, transparent)"
                                : "color-mix(in srgb, var(--warning) 26%, transparent)",
                            background:
                              String(anomaly.severity).toLowerCase() === "high"
                                ? "color-mix(in srgb, var(--negative) 6%, transparent)"
                                : "color-mix(in srgb, var(--warning) 7%, transparent)",
                          }}
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="text-xs font-semibold">{anomaly.title}</span>
                            <span className="text-[11px] font-semibold tabular-nums">
                              {formatINR(anomaly.amount)}
                            </span>
                          </div>
                          <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
                            {anomaly.reason}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="min-w-0 rounded-[12px] border border-[var(--border)] p-4">
                  <p className="font-[var(--font-display)] text-sm font-bold">
                    Next steps
                  </p>
                  {recommendations.length === 0 ? (
                    <p className="mt-2 text-xs text-[var(--text-secondary)]">
                      No recommendations for this period.
                    </p>
                  ) : (
                    <ul className="mt-2.5 space-y-2.5">
                      {recommendations.map((item, index) => (
                        <li key={`${item.title}-${index}`} className="rounded-[10px] bg-[var(--surface-secondary)] px-3 py-2.5">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="text-xs font-semibold">{item.title}</span>
                            <span className="text-[10px] font-bold uppercase tracking-wide text-[var(--primary)]">
                              {item.priority}
                            </span>
                          </div>
                          <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
                            {item.description || item.nextStep}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Cash-flow outlook */}
              {cashFlowOutlook && (
                <div className="min-w-0 rounded-[12px] border border-[var(--border)] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-[var(--font-display)] text-sm font-bold">
                      Cash-flow outlook
                    </p>
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide"
                      style={{
                        color: riskTone(cashFlowOutlook.level),
                        background: `color-mix(in srgb, ${riskTone(cashFlowOutlook.level)} 12%, transparent)`,
                      }}
                    >
                      <FiShield size={10} /> {cashFlowOutlook.level || "unknown"} outlook risk
                    </span>
                  </div>
                  <p className="mt-2 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
                    {cashFlowOutlook.summary}
                  </p>

                  {cashFlowOutlook.available && (
                    <>
                      <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-4">
                        <div className="rounded-[9px] bg-[var(--surface-secondary)] px-2.5 py-2">
                          <span className="block text-[10px] text-[var(--text-muted)]">
                            Projected income
                          </span>
                          <span className="font-semibold tabular-nums">
                            {formatINR(outlookExpected.totalIncome)}
                          </span>
                        </div>
                        <div className="rounded-[9px] bg-[var(--surface-secondary)] px-2.5 py-2">
                          <span className="block text-[10px] text-[var(--text-muted)]">
                            Projected expenses
                          </span>
                          <span className="font-semibold tabular-nums">
                            {formatINR(outlookExpected.totalExpenses)}
                          </span>
                        </div>
                        <div className="rounded-[9px] bg-[var(--surface-secondary)] px-2.5 py-2">
                          <span className="block text-[10px] text-[var(--text-muted)]">
                            Net cash flow
                          </span>
                          <span
                            className="font-semibold tabular-nums"
                            style={{
                              color:
                                Number(outlookExpected.netCashFlow) < 0
                                  ? "var(--negative)"
                                  : "var(--positive)",
                            }}
                          >
                            {formatINR(outlookExpected.netCashFlow)}
                          </span>
                        </div>
                        <div className="rounded-[9px] bg-[var(--surface-secondary)] px-2.5 py-2">
                          <span className="block text-[10px] text-[var(--text-muted)]">
                            Closing flow
                          </span>
                          <span
                            className="font-semibold tabular-nums"
                            style={{
                              color:
                                Number(outlookExpected.closingBalance) < 0
                                  ? "var(--negative)"
                                  : "var(--positive)",
                            }}
                          >
                            {formatINR(outlookExpected.closingBalance)}
                          </span>
                        </div>
                      </div>

                      {outlookMonthly.length > 0 && (
                        <div className="mt-3 overflow-x-auto">
                          <table className="w-full text-left text-[11px]">
                            <thead>
                              <tr className="border-b border-[var(--border)] text-[var(--text-muted)]">
                                <th className="py-1.5">Month</th>
                                <th className="py-1.5 text-right">Income</th>
                                <th className="py-1.5 text-right">Expenses</th>
                                <th className="py-1.5 text-right">Net</th>
                                <th className="py-1.5 text-right">Closing flow</th>
                              </tr>
                            </thead>
                            <tbody>
                              {outlookMonthly.map((month) => (
                                <tr
                                  key={month.month || month.label}
                                  className="border-b border-[var(--border)]/60"
                                >
                                  <td className="py-1.5">{month.label || month.month}</td>
                                  <td className="py-1.5 text-right tabular-nums">
                                    {formatINR(month.totalIncome)}
                                  </td>
                                  <td className="py-1.5 text-right tabular-nums">
                                    {formatINR(month.totalExpenses)}
                                  </td>
                                  <td className="py-1.5 text-right tabular-nums">
                                    {formatINR(month.netCashFlow)}
                                  </td>
                                  <td
                                    className="py-1.5 text-right font-semibold tabular-nums"
                                    style={{
                                      color:
                                        Number(month.closingBalance) < 0
                                          ? "var(--negative)"
                                          : "var(--text-primary)",
                                    }}
                                  >
                                    {formatINR(month.closingBalance)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {outlookRisks.length > 0 && (
                        <ul className="mt-3 space-y-1.5 border-t border-dashed border-[var(--border)] pt-3">
                          {outlookRisks.map((risk, index) => (
                            <li
                              key={index}
                              className="rounded-[10px] bg-[var(--surface-secondary)] px-3 py-2 text-[11px] leading-relaxed"
                            >
                              <span
                                className="font-semibold"
                                style={{ color: riskTone(risk.level) }}
                              >
                                {risk.title}
                              </span>
                              <span className="block text-[var(--text-secondary)]">
                                {risk.detail} {risk.action}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {Array.isArray(cashFlowOutlook.warnings) &&
                        cashFlowOutlook.warnings.length > 0 && (
                          <ul className="mt-3 space-y-1 border-t border-dashed border-[var(--border)] pt-2.5">
                            {cashFlowOutlook.warnings.map((warning, index) => (
                              <li
                                key={index}
                                className="text-[10.5px] leading-relaxed text-[var(--text-muted)]"
                              >
                                Forecast note: {warning}
                              </li>
                            ))}
                          </ul>
                        )}

                      {Array.isArray(cashFlowOutlook.dataNotes) &&
                        cashFlowOutlook.dataNotes.length > 0 && (
                          <p className="mt-3 border-t border-dashed border-[var(--border)] pt-2.5 text-[10.5px] leading-relaxed text-[var(--text-muted)]">
                            {cashFlowOutlook.dataNotes.join(" ")}
                          </p>
                        )}
                    </>
                  )}
                </div>
              )}

              {/* Market risk and goals */}
              {(marketRisk || goals.length > 0) && (
                <div className="grid gap-3 xl:grid-cols-2">
                  {marketRisk && (
                    <div className="min-w-0 rounded-[12px] border border-[var(--border)] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-[var(--font-display)] text-sm font-bold">
                          Market risk
                        </p>
                        <span
                          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide"
                          style={{
                            color: riskTone(marketRisk.level),
                            background: `color-mix(in srgb, ${riskTone(marketRisk.level)} 12%, transparent)`,
                          }}
                        >
                          <FiShield size={10} /> {marketRisk.level || "unknown"} market risk
                        </span>
                      </div>
                      <p className="mt-2 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
                        {marketRisk.summary}
                      </p>

                      {marketRisk.available && (
                        <>
                          <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                            <div className="rounded-[9px] bg-[var(--surface-secondary)] px-2.5 py-2">
                              <span className="block text-[10px] text-[var(--text-muted)]">Priced market value</span>
                              <span className="font-semibold tabular-nums">
                                {formatINR(marketPortfolio.currentValue)}
                              </span>
                            </div>
                            <div className="rounded-[9px] bg-[var(--surface-secondary)] px-2.5 py-2">
                              <span className="block text-[10px] text-[var(--text-muted)]">Priced cost</span>
                              <span className="font-semibold tabular-nums">
                                {formatINR(marketPortfolio.pricedInvested)}
                              </span>
                            </div>
                            <div className="rounded-[9px] bg-[var(--surface-secondary)] px-2.5 py-2">
                              <span className="block text-[10px] text-[var(--text-muted)]">Unrealized P/L</span>
                              <span
                                className="font-semibold tabular-nums"
                                style={{
                                  color:
                                    Number(marketPortfolio.pnl) < 0
                                      ? "var(--negative)"
                                      : "var(--positive)",
                                }}
                              >
                                {formatINR(marketPortfolio.pnl)}
                                {marketPortfolio.pnlPercent === null ||
                                marketPortfolio.pnlPercent === undefined
                                  ? ""
                                  : ` (${formatPercent(marketPortfolio.pnlPercent)})`}
                              </span>
                            </div>
                            <div className="rounded-[9px] bg-[var(--surface-secondary)] px-2.5 py-2">
                              <span className="block text-[10px] text-[var(--text-muted)]">Day change</span>
                              <span
                                className="font-semibold tabular-nums"
                                style={{
                                  color:
                                    Number(marketPortfolio.dayChange) < 0
                                      ? "var(--negative)"
                                      : "var(--positive)",
                                }}
                              >
                                {formatINR(marketPortfolio.dayChange)}
                                {marketPortfolio.dayChangePercent === null ||
                                marketPortfolio.dayChangePercent === undefined
                                  ? ""
                                  : ` (${formatPercent(marketPortfolio.dayChangePercent)})`}
                              </span>
                            </div>
                          </div>

                          {marketIndices.filter((index) => index.available).length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {marketIndices
                                .filter((index) => index.available)
                                .map((index) => (
                                  <span
                                    key={index.label}
                                    className="rounded-full border border-[var(--border)] px-2.5 py-1 text-[10.5px] text-[var(--text-secondary)]"
                                  >
                                    {index.label}{" "}
                                    <span className="font-semibold tabular-nums">
                                      {index.price === null || index.price === undefined
                                        ? "—"
                                        : index.price.toLocaleString("en-IN")}
                                    </span>{" "}
                                    <span
                                      style={{
                                        color:
                                          Number(index.changePercent) < 0
                                            ? "var(--negative)"
                                            : "var(--positive)",
                                      }}
                                    >
                                      {index.changePercent === null ||
                                      index.changePercent === undefined
                                        ? "—"
                                        : `${index.changePercent >= 0 ? "+" : ""}${formatPercent(index.changePercent)}`}
                                    </span>
                                  </span>
                                ))}
                            </div>
                          )}

                          {Array.isArray(marketRisk.factors) && marketRisk.factors.length > 0 && (
                            <ul className="mt-3 space-y-2">
                              {marketRisk.factors.map((factor, index) => (
                                <li
                                  key={`${factor.title}-${index}`}
                                  className="rounded-[10px] bg-[var(--surface-secondary)] px-3 py-2.5"
                                >
                                  <div className="flex items-baseline justify-between gap-2">
                                    <p className="text-xs font-semibold">{factor.title}</p>
                                    <span
                                      className="text-[10px] font-bold uppercase tracking-wide"
                                      style={{ color: factorTone(factor.level) }}
                                    >
                                      {factor.level}
                                    </span>
                                  </div>
                                  {factor.detail && (
                                    <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
                                      {factor.detail}
                                    </p>
                                  )}
                                  {factor.action && (
                                    <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                                      <span className="font-semibold text-[var(--text-primary)]">Action: </span>
                                      {factor.action}
                                    </p>
                                  )}
                                </li>
                              ))}
                            </ul>
                          )}

                          {Array.isArray(marketRisk.tips) && marketRisk.tips.length > 0 && (
                            <ul className="mt-3 space-y-1.5 border-t border-dashed border-[var(--border)] pt-3">
                              {marketRisk.tips.map((tip, index) => (
                                <li
                                  key={index}
                                  className="flex items-start gap-2 text-[11.5px] leading-relaxed text-[var(--text-secondary)]"
                                >
                                  <span className="text-[var(--primary)]">•</span>
                                  <span>{tip}</span>
                                </li>
                              ))}
                            </ul>
                          )}

                          {Array.isArray(marketRisk.dataNotes) && marketRisk.dataNotes.length > 0 && (
                            <p className="mt-3 border-t border-dashed border-[var(--border)] pt-2.5 text-[10.5px] leading-relaxed text-[var(--text-muted)]">
                              {marketRisk.dataNotes.join(" ")}
                            </p>
                          )}
                        </>
                      )}
                    </div>
                  )}

                  {goals.length > 0 && (
                    <div className="min-w-0 rounded-[12px] border border-[var(--border)] p-4">
                      <p className="font-[var(--font-display)] text-sm font-bold">
                        Goals and improvement tips
                      </p>
                      <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                        Progress against your saved goals, or planning targets when none are saved
                      </p>
                      <ul className="mt-3 space-y-2.5">
                        {goals.map((goal) => {
                          const tone = goalTone(goal.status);
                          const progress =
                            goal.progressPct === null || goal.progressPct === undefined
                              ? null
                              : Math.max(0, Math.min(100, Number(goal.progressPct)));
                          return (
                            <li
                              key={goal.id || goal.title}
                              className="rounded-[10px] border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5"
                            >
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <p className="text-xs font-semibold">{goal.title}</p>
                                <span
                                  className="text-[10px] font-bold uppercase tracking-wide"
                                  style={{ color: tone }}
                                >
                                  {String(goal.status || "").replace(/-/g, " ")}
                                </span>
                              </div>
                              <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                                Current:{" "}
                                <span className="font-semibold text-[var(--text-primary)]">
                                  {goal.current}
                                </span>{" "}
                                · Target: {goal.target}
                              </p>
                              {progress !== null && (
                                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--surface-tertiary)]">
                                  <div
                                    className="h-full rounded-full"
                                    style={{
                                      width: `${Math.max(3, progress)}%`,
                                      background: tone,
                                    }}
                                  />
                                </div>
                              )}
                              {goal.detail && (
                                <p className="mt-1.5 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
                                  {goal.detail}
                                </p>
                              )}
                              {Array.isArray(goal.tips) && goal.tips.length > 0 && (
                                <ul className="mt-1.5 space-y-1">
                                  {goal.tips.map((tip, index) => (
                                    <li
                                      key={index}
                                      className="flex items-start gap-1.5 text-[11px] leading-relaxed text-[var(--text-secondary)]"
                                    >
                                      <span className="text-[var(--primary)]">•</span>
                                      <span>{tip}</span>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Tips */}
              {reportTips.length > 0 && (
                <div className="rounded-[12px] border border-[color-mix(in_srgb,var(--primary)_18%,transparent)] bg-[color-mix(in_srgb,var(--primary)_4%,transparent)] p-4">
                  <p className="font-[var(--font-display)] text-sm font-bold">
                    Tips for you
                  </p>
                  <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
                    {reportTips.map((tip) => (
                      <li key={tip} className="flex items-start gap-2 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
                        <span className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--primary)_14%,transparent)] text-[var(--primary)]">
                          <FiCheck size={10} strokeWidth={3} />
                        </span>
                        <span className="min-w-0">{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Records */}
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-[var(--font-display)] text-sm font-bold">
                    Recent expense records
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Showing {latestRecords.length} of {Number(records.count) || latestRecords.length} records
                  </p>
                </div>

                {latestRecords.length === 0 ? (
                  <p className="mt-2 rounded-[12px] border border-dashed border-[var(--border)] px-4 py-6 text-center text-xs text-[var(--text-secondary)]">
                    No expense records yet. The report will show totals only.
                  </p>
                ) : (
                  <ul className="mt-2 divide-y divide-[var(--border)] rounded-[12px] border border-[var(--border)]">
                    {latestRecords.map((record) => (
                      <li
                        key={record.id}
                        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 px-3 py-2.5 sm:grid-cols-[minmax(0,1fr)_110px_120px]"
                      >
                        <span className="truncate text-xs font-medium">
                          {record.description || "Expense"}
                        </span>
                        <span className="order-3 col-start-1 text-[11px] text-[var(--text-muted)] sm:order-none sm:col-start-2 sm:text-right">
                          {formatDay(record.date)}
                        </span>
                        <span className="text-right text-xs font-semibold tabular-nums">
                          {formatINR(record.amount)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                {Number(records.count) > latestRecords.length && (
                  <p className="mt-2 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                    The PDF lists the latest {Number(records.detailLimit) || 1000} records of{" "}
                    {Number(records.count)}. Totals above cover every record.
                  </p>
                )}
              </div>

              {confidence && (
                <div className="rounded-[12px] border border-dashed border-[var(--border)] px-4 py-3 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  <span className="font-semibold text-[var(--text-primary)]">
                    Data confidence: {confidence.level || "low"}
                  </span>
                  {Array.isArray(confidence.limitations) && confidence.limitations.length > 0
                    ? ` — ${confidence.limitations.join(" ")}`
                    : " — enough history is available for these figures."}
                </div>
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
