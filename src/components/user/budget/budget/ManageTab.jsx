import { motion } from "framer-motion";
import { FiTarget, FiPlus, FiTrash2 } from "react-icons/fi";

const ManageTab = ({ budgets, onRequestDelete, onAdd }) => (
  <motion.div
    key="manage"
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
    transition={{ duration: 0.25 }}
    className="space-y-4"
  >
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-baseline gap-2">
        <h3 className="font-[var(--font-display)] text-base font-bold tracking-tight text-[var(--text-primary)]">
          Budget Configuration
        </h3>
        <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
          {budgets.length} Items
        </span>
      </div>
      <button
        onClick={onAdd}
        className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--border)] bg-[var(--surface-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--primary)] transition-colors hover:bg-[var(--surface-secondary)]"
      >
        <FiPlus size={14} /> NEW BUDGET
      </button>
    </div>

    {budgets.length === 0 ? (
      <div className="flex flex-col items-center gap-3 rounded-[14px] border border-[var(--border)] bg-[var(--surface-primary)] px-6 py-20 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-[14px] border border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--text-secondary)]">
          <FiTarget size={24} />
        </div>
        <p className="text-sm font-semibold text-[var(--text-primary)]">
          Static limits not found
        </p>
      </div>
    ) : (
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {budgets.map((b, idx) => (
          <motion.div
            key={b._id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            whileHover={{ y: -2 }}
            className="group relative overflow-hidden rounded-[14px] border border-[var(--border)] bg-[var(--surface-primary)] p-4 transition-shadow hover:shadow-[var(--shadow-panel)]"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                  {typeof b.categoryID === "object"
                    ? b.categoryID?.name
                    : b.description || "Uncategorized"}
                </p>
                <p className="mt-1 max-w-[190px] truncate text-[11px] text-[var(--text-secondary)]">
                  {b.description || "NO DETAILS"}
                </p>
              </div>
              <button
                aria-label="Delete budget"
                onClick={() => onRequestDelete(b)}
                className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-[8px] border border-transparent text-[var(--text-secondary)] transition-colors hover:border-[color-mix(in_srgb,var(--negative)_30%,transparent)] hover:bg-[color-mix(in_srgb,var(--negative)_10%,transparent)] hover:text-[var(--negative)]"
              >
                <FiTrash2 size={13} />
              </button>
            </div>
            <div className="mt-5 flex items-end justify-between gap-2">
              <p className="font-[var(--font-display)] text-xl font-bold tracking-tight text-[var(--primary)] tabular-nums">
                ₹{Number(b.amount).toLocaleString("en-IN")}
              </p>
              <span className="text-[10.5px] text-[var(--text-secondary)]">
                monthly limit
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    )}
  </motion.div>
);

export default ManageTab;
