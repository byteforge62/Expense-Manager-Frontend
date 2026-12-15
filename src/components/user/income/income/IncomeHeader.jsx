import { FiPlus, FiTrendingUp } from "react-icons/fi";
import PageIntro from "../../PageIntro";

const IncomeHeader = ({ onAdd }) => (
  <PageIntro
    icon={<FiTrendingUp size={15} />}
    title="Income"
    description="Review income sources and trends, and manage recurring income."
    action={
      <button
        onClick={onAdd}
        className="inline-flex items-center gap-1.5 rounded-[10px] bg-[var(--primary)] px-3.5 py-2 text-xs font-semibold text-[var(--primary-foreground)] transition-opacity hover:opacity-90"
      >
        <FiPlus size={14} /> Add income
      </button>
    }
  />
);

export default IncomeHeader;
