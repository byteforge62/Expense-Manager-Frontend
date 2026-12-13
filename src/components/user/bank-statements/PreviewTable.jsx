import { FiAlertTriangle, FiCheck } from "react-icons/fi";

// Interactive preview: nothing is saved until the user confirms.

// Each mode keeps its tint in dark mode: a light pastel chip would glare on
// the dark card. The dark pairs use a low-alpha fill and a light label.
const MODE_STYLES = {
  GPay: "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300",
  PhonePe:
    "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300",
  Paytm:
    "border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-500/30 dark:bg-cyan-500/10 dark:text-cyan-300",
  CRED: "border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-500/30 dark:bg-slate-500/15 dark:text-slate-300",
  UPI: "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300",
  IMPS: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300",
  NEFT: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300",
  RTGS: "border-teal-200 bg-teal-50 text-teal-700 dark:border-teal-500/30 dark:bg-teal-500/10 dark:text-teal-300",
  "NACH/ECS":
    "border-lime-200 bg-lime-50 text-lime-700 dark:border-lime-500/30 dark:bg-lime-500/10 dark:text-lime-300",
  "ATM Cash":
    "border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-500/30 dark:bg-orange-500/10 dark:text-orange-300",
  "POS/Debit Card":
    "border-pink-200 bg-pink-50 text-pink-700 dark:border-pink-500/30 dark:bg-pink-500/10 dark:text-pink-300",
  Cheque:
    "border-stone-300 bg-stone-100 text-stone-700 dark:border-stone-500/30 dark:bg-stone-500/15 dark:text-stone-300",
  "Bank Transfer": "border-border bg-muted text-muted-foreground",
};

const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const formatDate = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const ModeBadge = ({ mode }) => (
  <span
    className={`inline-flex whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
      MODE_STYLES[mode] || MODE_STYLES["Bank Transfer"]
    }`}
  >
    {mode}
  </span>
);

const DuplicateChip = () => (
  <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
    <FiAlertTriangle size={10} />
    Already imported (duplicate)
  </span>
);

const Amount = ({ row, className = "" }) => (
  <p
    className={`shrink-0 whitespace-nowrap font-semibold tabular-nums ${
      row.type === "CREDIT" ? "text-emerald-600" : "text-destructive"
    } ${className}`}
  >
    {row.type === "CREDIT" ? "+" : "−"}
    {rupees.format(row.amount)}
  </p>
);

export const PreviewTable = ({
  step,
  rows,
  summary,
  categories,
  selectedCount,
  onToggle,
  onCategoryChange,
  onMerchantChange,
  onConfirm,
  onCancel,
  busy,
}) => {
  const expenseCategories = categories.filter(
    (category) => category.type !== "income",
  );

  // One category list for a row, used by the phone cards and the table.
  const renderCategory = (row, className) => (
    <select
      value={row.category}
      onChange={(event) => onCategoryChange(row.index, event.target.value)}
      aria-label={`Category for row ${row.index + 1}`}
      className={`rounded border border-border bg-background px-1.5 text-[11px] text-card-foreground focus:border-primary focus:outline-none ${className}`}
    >
      {!expenseCategories.some(
        (category) =>
          category.name.toLowerCase() === row.category.toLowerCase(),
      ) && <option value={row.category}>{row.category}</option>}
      {expenseCategories.map((category) => (
        <option key={category._id} value={category.name}>
          {category.name}
        </option>
      ))}
    </select>
  );

  return (
    <section className="rounded-xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div>
          {step ? (
            <span className="mb-1 inline-flex rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary ring-1 ring-primary/20">
              Step {step}
            </span>
          ) : null}
          <h2 className="text-sm font-semibold text-card-foreground">
            Review {rows.length} parsed rows
          </h2>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {summary?.newCount ?? 0} new • {summary?.duplicateCount ?? 0} already
            imported • {selectedCount} selected
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="rounded-md border border-border bg-muted px-2 py-1 font-medium text-muted-foreground">
            Debits {rupees.format(summary?.totalDebit || 0)}
          </span>
          <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
            Credits {rupees.format(summary?.totalCredit || 0)}
          </span>
        </div>
      </div>

      {/* Phone: one card per row, so the mode, the category and the amount
          stay in view without a sideways scroll. */}
      <ul className="divide-y divide-border sm:hidden">
        {rows.map((row) => (
          <li
            key={row.index}
            className={`flex items-start gap-2 px-2 py-2.5 ${
              row.isDuplicate ? "bg-muted/30" : ""
            }`}
          >
            <label className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-md hover:bg-muted has-[:disabled]:cursor-not-allowed">
              <input
                type="checkbox"
                checked={row.selected}
                disabled={row.isDuplicate}
                onChange={() => onToggle(row.index)}
                aria-label={`Include row ${row.index + 1}`}
                className="h-4 w-4 accent-[var(--primary)] disabled:opacity-40"
              />
            </label>

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <input
                  value={row.merchantOrPayee || ""}
                  onChange={(event) =>
                    onMerchantChange(row.index, event.target.value)
                  }
                  placeholder="Unnamed"
                  aria-label={`Merchant or payee for row ${row.index + 1}`}
                  className="min-h-10 w-full min-w-0 rounded border border-transparent bg-transparent px-1 text-sm font-medium text-card-foreground hover:border-border focus:border-primary focus:bg-background focus:outline-none"
                />
                <Amount row={row} className="pt-2.5 text-sm" />
              </div>

              <div className="flex flex-wrap items-center gap-1.5 px-1">
                <span className="text-[11px] text-muted-foreground">
                  {formatDate(row.date)}
                </span>
                <ModeBadge mode={row.paymentMode} />
              </div>

              {row.description ? (
                <p className="mt-1 line-clamp-2 px-1 text-[10px] leading-snug text-muted-foreground">
                  {row.description}
                </p>
              ) : null}

              {row.isDuplicate ? (
                <div className="mt-1 px-1">
                  <DuplicateChip />
                </div>
              ) : null}

              <div className="mt-1.5 px-1">
                {renderCategory(row, "min-h-10 w-full text-xs")}
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden max-h-[520px] overflow-auto sm:block">
        <table className="w-full min-w-[820px] border-collapse text-xs">
          <thead className="sticky top-0 z-10 bg-muted text-left text-[10px] uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="w-9 px-3 py-2 font-semibold"> </th>
              <th className="px-2 py-2 font-semibold">Date</th>
              <th className="px-2 py-2 font-semibold">Merchant / payee</th>
              <th className="w-[110px] px-2 py-2 font-semibold">Mode</th>
              <th className="w-[150px] px-2 py-2 font-semibold">Category</th>
              <th className="w-[116px] px-2 py-2 text-right font-semibold">
                Amount
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.index}
                className={`border-t border-border align-top ${
                  row.isDuplicate ? "bg-muted/40 text-muted-foreground" : ""
                }`}
              >
                <td className="px-2 py-2 sm:px-3">
                  {/* The label gives the small checkbox a full 32 px tap area. */}
                  <label className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md hover:bg-muted has-[:disabled]:cursor-not-allowed">
                    <input
                      type="checkbox"
                      checked={row.selected}
                      disabled={row.isDuplicate}
                      onChange={() => onToggle(row.index)}
                      aria-label={`Include row ${row.index + 1}`}
                      className="h-4 w-4 accent-[var(--primary)] disabled:opacity-40"
                    />
                  </label>
                </td>

                <td className="whitespace-nowrap px-2 py-2 text-[11px]">
                  {formatDate(row.date)}
                </td>

                <td className="px-2 py-2">
                  <input
                    value={row.merchantOrPayee || ""}
                    onChange={(event) =>
                      onMerchantChange(row.index, event.target.value)
                    }
                    placeholder="Unnamed"
                    aria-label={`Merchant or payee for row ${row.index + 1}`}
                    className="w-full rounded border border-transparent bg-transparent px-1 py-0.5 text-xs font-medium text-card-foreground hover:border-border focus:border-primary focus:bg-background focus:outline-none"
                  />
                  <p className="mt-0.5 line-clamp-2 px-1 text-[10px] leading-snug text-muted-foreground">
                    {row.description}
                  </p>
                  {row.isDuplicate && (
                    <div className="mt-1">
                      <DuplicateChip />
                    </div>
                  )}
                </td>

                <td className="px-2 py-2">
                  <ModeBadge mode={row.paymentMode} />
                </td>

                <td className="px-2 py-2">
                  {renderCategory(row, "w-full py-1")}
                </td>

                <td className="px-2 py-2 text-right">
                  <Amount row={row} className="text-xs" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3">
        <p className="text-[11px] text-muted-foreground">
          Debits become expenses. Credits become income. Duplicate rows are
          unchecked and cannot be saved twice.
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="inline-flex min-h-10 items-center rounded-md border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:text-card-foreground disabled:opacity-50 sm:min-h-0"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy || selectedCount === 0}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-0"
          >
            <FiCheck size={13} />
            {busy ? "Importing…" : `Import ${selectedCount} transactions`}
          </button>
        </div>
      </div>
    </section>
  );
};

export default PreviewTable;
