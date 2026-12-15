import { FiPlus, FiTrendingDown } from "react-icons/fi";
import PageIntro from "../../PageIntro";

const ExpenseHeader = ({ onAdd }) => (
  <PageIntro
    icon={<FiTrendingDown size={15} />}
    title="Expenses"
    description="Review spending by category, date, and amount."
    action={
      <button
        onClick={onAdd}
        className="inline-flex items-center gap-1.5 rounded-[10px] bg-[var(--primary)] px-3.5 py-2 text-xs font-semibold text-[var(--primary-foreground)] transition-opacity hover:opacity-90"
      >
        <FiPlus size={14} /> Add expense
      </button>
    }
  />
);

export default ExpenseHeader;
