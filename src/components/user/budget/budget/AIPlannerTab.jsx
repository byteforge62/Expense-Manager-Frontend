import { motion } from "framer-motion";
import { FiCpu, FiRefreshCw, FiZap, FiTarget } from "react-icons/fi";
import { Shimmer } from "./budgetUi";

const AIPlannerTab = ({ plan, loading, onGenerate }) => {
  const maxRecommended = plan?.budgetPlan?.length
    ? Math.max(...plan.budgetPlan.map((item) => Number(item.recommended) || 0))
    : 0;

  return (
    <motion.div
      key="ai planner"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className="space-y-4"
    >
      <div className="overflow-hidden rounded-[14px] border border-[var(--border)] bg-[var(--surface-primary)]">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] px-4 py-4 sm:px-5 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[11px] border border-[color-mix(in_srgb,var(--primary)_22%,transparent)] bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-[var(--primary)]">
              <FiCpu size={18} />
            </div>
            <div>
              <h2 className="font-[var(--font-display)] text-base font-bold text-[var(--text-primary)]">
                Budget planning
              </h2>
              <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                Suggestions based on your recorded spending.
              </p>
            </div>
          </div>
          <button
            onClick={onGenerate}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-[var(--primary)] px-4 py-2.5 text-xs font-semibold text-[var(--primary-foreground)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <FiRefreshCw size={14} className="animate-spin" /> ANALYZING...
              </>
            ) : (
              <>
                <FiZap size={14} /> GENERATE STRATEGY
              </>
            )}
          </button>
        </div>

        {!plan && !loading && (
          <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-[14px] border border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--text-secondary)]">
              <FiCpu size={26} />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Intelligence Engine Offline
              </p>
              <p className="mx-auto mt-1 max-w-sm text-xs text-[var(--text-secondary)]">
                Click generate to analyze your income, recurring payments,
                and historical spending.
              </p>
            </div>
          </div>
        )}

        {loading && (
          <div className="space-y-3 p-4 sm:p-5">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <Shimmer key={i} className="h-20" />
              ))}
            </div>
            <Shimmer className="h-56" />
          </div>
        )}

        {plan && !loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4 p-4 sm:p-5"
          >
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {[
                {
                  label: "Est. Income",
                  value: `₹${plan.snapshot.income}`,
                  color: "var(--positive)",
                },
                {
                  label: "Fixed Costs",
                  value: `₹${plan.snapshot.expenses}`,
                  color: "var(--negative)",
                },
                {
                  label: "Free Surplus",
                  value: `₹${plan.snapshot.surplus}`,
                  color: "var(--primary)",
                },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-[12px] border border-[var(--border)] bg-[var(--surface-secondary)] p-4"
                >
                  <p className="mb-1.5 text-[10.5px] font-semibold text-[var(--text-secondary)]">
                    {s.label}
                  </p>
                  <p
                    className="font-[var(--font-display)] text-xl font-bold tracking-tight tabular-nums"
                    style={{ color: s.color }}
                  >
                    {s.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-2">
              <div className="overflow-hidden rounded-[12px] border border-[var(--border)] bg-[var(--surface-secondary)]">
                <div className="border-b border-[var(--border)] px-4 py-3">
                  <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                    Recommended Allocations
                  </h3>
                </div>
                <div className="divide-y divide-[var(--border)]">
                  {plan.budgetPlan.map((item, i) => {
                    const share =
                      maxRecommended > 0
                        ? Math.round((Number(item.recommended) / maxRecommended) * 100)
                        : 0;
                    return (
                      <div
                        key={i}
                        className="px-4 py-3 transition-colors hover:bg-[var(--surface-primary)]"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-[8px] bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-[var(--primary)]">
                              <FiTarget size={13} />
                            </span>
                            <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
                              {item.category}
                            </span>
                          </div>
                          <span className="text-xs font-bold tabular-nums text-[var(--primary)]">
                            ₹{item.recommended}
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--surface-tertiary)]">
                          <div
                            className="h-full rounded-full bg-[var(--primary)] transition-[width] duration-500"
                            style={{ width: `${share}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-[12px] border border-[color-mix(in_srgb,var(--positive)_22%,var(--border))] bg-[color-mix(in_srgb,var(--positive)_6%,var(--surface-primary))] p-4">
                <div className="mb-4 flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-[color-mix(in_srgb,var(--positive)_12%,transparent)] text-[var(--positive)]">
                    <FiZap size={14} />
                  </span>
                  <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                    Actionable Insights
                  </h3>
                </div>
                <ul className="space-y-3">
                  {plan.recommendations.map((tip, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--text-secondary)]"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[var(--positive)]" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default AIPlannerTab;
