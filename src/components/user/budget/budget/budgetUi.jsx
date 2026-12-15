import { motion } from "framer-motion";

const Shimmer = ({ className = "" }) => (
  <div
    className={`relative overflow-hidden rounded-[10px] border border-[var(--border)] bg-[var(--surface-tertiary)] ${className}`}
  >
    <div
      className="absolute inset-0 -translate-x-full animate-[shimmer_1.4s_infinite]
                    bg-gradient-to-r from-transparent via-[var(--surface-primary)]/40 to-transparent"
    />
  </div>
);

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface-primary)] px-3 py-2 shadow-[var(--shadow-panel)]">
      {label && (
        <p className="mb-1 text-[10.5px] font-medium text-[var(--text-secondary)]">
          {label}
        </p>
      )}
      {payload.map((p, i) => (
        <p
          key={i}
          className="text-xs font-semibold tabular-nums"
          style={{ color: p.color || "var(--text-primary)" }}
        >
          {p.name}: ₹{p.value?.toLocaleString("en-IN")}
        </p>
      ))}
    </div>
  );
};

const BudgetProgress = ({ pct }) => {
  const color =
    pct >= 100
      ? "var(--negative)"
      : pct >= 90
        ? "var(--warning)"
        : pct >= 70
          ? "var(--warning)"
          : "var(--positive)";
  return (
    <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-tertiary)]">
      <motion.div
        data-testid="budget-progress"
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(pct, 100)}%` }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        style={{ backgroundColor: color }}
        className="h-full rounded-full"
      />
    </div>
  );
};

const Field = ({ label, icon, error, children }) => (
  <div className="space-y-1.5">
    <label className="ml-0.5 block text-[11px] font-semibold text-[var(--text-secondary)]">
      {label}
    </label>
    <div className="group relative">
      {icon && (
        <span className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-[var(--text-muted)] transition-colors group-focus-within:text-[var(--primary)]">
          {icon}
        </span>
      )}
      {children}
    </div>
    {error && (
      <p className="ml-0.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--negative)]">
        <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[var(--negative)]" />
        {error}
      </p>
    )}
  </div>
);

export { Shimmer, ChartTooltip, BudgetProgress, Field };
