import { motion } from "framer-motion";
import { FiTarget, FiPlus } from "react-icons/fi";
import { BudgetProgress } from "./budgetUi";

const OverviewTab = ({ summary, onAdd }) => (
  <motion.div
    key="overview"
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
    transition={{ duration: 0.25 }}
    className="space-y-4"
  >
    {summary.length === 0 ? (
      <div className="flex flex-col items-center gap-3 rounded-[14px] border border-[var(--border)] bg-[var(--surface-primary)] px-6 py-20 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-[14px] border border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--text-secondary)]">
          <FiTarget size={24} />
        </div>
        <div>
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            Your budget plan is empty
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Create category budgets to keep your finances in check.
          </p>
        </div>
        <button
          onClick={onAdd}
          className="mt-2 inline-flex items-center gap-1.5 rounded-[10px] bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--primary-foreground)] transition-opacity hover:opacity-90"
        >
          <FiPlus size={14} /> CREATE BUDGET
        </button>
      </div>
    ) : (
      <div className="grid gap-2.5 sm:grid-cols-2">
        {summary.map((item, idx) => {
          const pct =
            item.allocated > 0
              ? Math.round((item.spent / item.allocated) * 100)
              : 0;
          const statusColor =
            pct >= 100
              ? "var(--negative)"
              : pct >= 70
                ? "var(--warning)"
                : "var(--positive)";
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              whileHover={{ y: -2 }}
              className="rounded-[14px] border border-[var(--border)] bg-[var(--surface-primary)] p-4 transition-shadow hover:shadow-[var(--shadow-panel)]"
            >
              <div className="mb-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-[var(--text-primary)]">
                    {item.category}
                  </h3>
                  <p className="mt-1 text-[11px] font-medium text-[var(--text-secondary)]">
                    ₹{item.spent.toLocaleString("en-IN")} OF ₹
                    {item.allocated.toLocaleString("en-IN")} USED
                  </p>
                </div>
                <span
                  className="rounded-full border px-2.5 py-0.5 text-[11px] font-bold tabular-nums"
                  style={{
                    color: statusColor,
                    backgroundColor: `color-mix(in srgb, ${statusColor} 10%, transparent)`,
                    borderColor: `color-mix(in srgb, ${statusColor} 24%, transparent)`,
                  }}
                >
                  {pct}%
                </span>
              </div>
              <BudgetProgress pct={pct} />
              <div className="mt-3 flex items-center justify-between gap-2 text-[11px] font-semibold">
                <span className="text-[var(--text-secondary)]">
                  SPENT:{" "}
                  <span style={{ color: "var(--negative)" }}>
                    ₹{item.spent.toLocaleString("en-IN")}
                  </span>
                </span>
                <span
                  className="tabular-nums"
                  style={{
                    color: item.remaining >= 0 ? "var(--positive)" : "var(--negative)",
                  }}
                >
                  {item.remaining >= 0
                    ? `₹${item.remaining.toLocaleString("en-IN")} LEFT`
                    : `₹${Math.abs(item.remaining).toLocaleString("en-IN")} OVER`}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    )}
  </motion.div>
);

export default OverviewTab;
