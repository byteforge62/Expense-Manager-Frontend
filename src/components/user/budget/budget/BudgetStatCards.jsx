import {
  FiTarget,
  FiTrendingDown,
  FiDollarSign,
  FiAlertTriangle,
  FiCheckCircle,
} from "react-icons/fi";

const BudgetStatCards = ({
  totalAllocated,
  totalSpent,
  totalRemaining,
  overBudgetCount,
}) => (
  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
    {[
      {
        label: "Total Allocated",
        value: `₹${totalAllocated.toLocaleString("en-IN")}`,
        color: "var(--primary)",
        valueColor: "var(--text-primary)",
        icon: <FiTarget size={15} />,
      },
      {
        label: "Total Spent",
        value: `₹${totalSpent.toLocaleString("en-IN")}`,
        color: "var(--negative)",
        valueColor: "var(--text-primary)",
        icon: <FiTrendingDown size={15} />,
      },
      {
        label: "Remaining",
        value: `₹${Math.abs(totalRemaining).toLocaleString("en-IN")}`,
        color: totalRemaining >= 0 ? "var(--positive)" : "var(--negative)",
        valueColor:
          totalRemaining >= 0 ? "var(--text-primary)" : "var(--negative)",
        icon: <FiDollarSign size={15} />,
      },
      {
        label: "Over Budget",
        value: overBudgetCount,
        color: overBudgetCount > 0 ? "var(--warning)" : "var(--positive)",
        valueColor:
          overBudgetCount > 0 ? "var(--warning)" : "var(--text-primary)",
        icon:
          overBudgetCount > 0 ? (
            <FiAlertTriangle size={15} />
          ) : (
            <FiCheckCircle size={15} />
          ),
      },
    ].map((card) => (
      <div
        key={card.label}
        className="min-w-0 rounded-[12px] border border-[var(--border)] bg-[var(--surface-primary)] p-4"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[10.5px] font-semibold text-[var(--text-secondary)]">
            {card.label}
          </p>
          <span
            className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-[8px]"
            style={{
              color: card.color,
              backgroundColor: `color-mix(in srgb, ${card.color} 12%, transparent)`,
            }}
          >
            {card.icon}
          </span>
        </div>
        <p
          className="mt-2 truncate font-[var(--font-display)] text-[1.35rem] font-bold leading-none tracking-tight"
          style={{
            color: card.valueColor,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {card.value}
        </p>
      </div>
    ))}
  </div>
);

export default BudgetStatCards;
