import { motion } from "framer-motion";
import { FiPlus } from "react-icons/fi";

const BudgetHeader = ({ activeTab, onTabChange, tabs, onAdd, children }) => (
  <>
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
    >
      <div>
        <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[var(--primary)]">
          Planning / Limits
        </p>
        <h1 className="mt-1.5 font-[var(--font-display)] text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-[1.75rem]">
          Budgets
        </h1>
        <p className="mt-1 text-[12.5px] text-[var(--text-secondary)]">
          Set category limits and keep an eye on how much is left.
        </p>
      </div>
      <button
        onClick={onAdd}
        className="inline-flex items-center gap-2 self-start rounded-[10px] bg-[var(--primary)] px-4 py-2.5 text-xs font-semibold text-[var(--primary-foreground)] transition-colors hover:opacity-90"
      >
        <FiPlus size={15} /> Add budget
      </button>
    </motion.div>

    {children}

    <div className="mt-5 flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-[10px] border border-[var(--border)] bg-[var(--surface-primary)] p-1">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          aria-pressed={activeTab === tab.id}
          className={`flex items-center gap-2 whitespace-nowrap rounded-[7px] px-3.5 py-2 text-xs font-semibold transition-colors ${
            activeTab === tab.id
              ? "bg-[var(--surface-tertiary)] text-[var(--primary)]"
              : "text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          {tab.icon}
          {tab.label}
        </button>
      ))}
    </div>
  </>
);

export default BudgetHeader;
