import { FiPlus, FiTarget } from "react-icons/fi";
import PageIntro from "../../PageIntro";

const BudgetHeader = ({ activeTab, onTabChange, tabs, onAdd, children }) => (
  <>
    <PageIntro
      icon={<FiTarget size={15} />}
      title="Budgets"
      description="Set category limits and keep an eye on how much is left."
      action={
        <button
          onClick={onAdd}
          className="inline-flex items-center gap-2 rounded-[10px] bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--primary-foreground)] transition-colors hover:opacity-90"
        >
          <FiPlus size={15} /> Add budget
        </button>
      }
    />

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
