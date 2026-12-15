import { useState } from "react";
import { motion } from "framer-motion";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";
import { FiPieChart, FiBarChart2 } from "react-icons/fi";
import { ChartTooltip } from "./budgetUi";
import { COLORS } from "./budgetConfig";

const AnalyticsTab = ({ summary }) => {
  const [metric, setMetric] = useState("amount");

  const spendData = summary.map((s) => ({
    name: s.category,
    value: s.spent,
  }));

  const barData =
    metric === "amount"
      ? summary.map((s) => ({
          name: s.category,
          allocated: s.allocated,
          spent: s.spent,
        }))
      : summary.map((s) => ({
          name: s.category,
          allocated: 100,
          spent:
            s.allocated > 0 ? Math.round((s.spent / s.allocated) * 100) : 0,
        }));

  return (
    <motion.div
      key="analytics"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className="grid grid-cols-1 gap-2.5 xl:grid-cols-2"
    >
      <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface-primary)] p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-[var(--primary)]">
            <FiPieChart size={14} />
          </div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Spending by Category
          </h3>
        </div>
        {summary.length === 0 ? (
          <div className="flex h-56 items-center justify-center text-sm text-[var(--text-secondary)]">
            No data available
          </div>
        ) : (
          <>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={spendData}
                  dataKey="value"
                  outerRadius={85}
                  innerRadius={55}
                  paddingAngle={4}
                  label={false}
                >
                  {summary.map((_, i) => (
                    <Cell
                      key={i}
                      fill={COLORS[i % COLORS.length]}
                      strokeWidth={0}
                    />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              {summary.map((s, i) => (
                <span
                  key={i}
                  className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-secondary)]"
                >
                  <span
                    className="h-2.5 w-2.5 flex-shrink-0 rounded-full"
                    style={{ background: COLORS[i % COLORS.length] }}
                  />
                  {s.category}
                </span>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface-primary)] p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[color-mix(in_srgb,var(--positive)_12%,transparent)] text-[var(--positive)]">
              <FiBarChart2 size={14} />
            </div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Allocated vs Spent
            </h3>
          </div>
          {summary.length > 0 && (
            <div className="flex items-center gap-0.5 rounded-[9px] border border-[var(--border)] bg-[var(--surface-secondary)] p-0.5">
              {[
                { id: "amount", label: "Amount" },
                { id: "percent", label: "Utilization %" },
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setMetric(option.id)}
                  aria-pressed={metric === option.id}
                  className={`rounded-[7px] px-2 py-1 text-[10.5px] font-semibold transition-colors ${
                    metric === option.id
                      ? "bg-[var(--surface-primary)] text-[var(--primary)] shadow-[var(--shadow-panel)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {summary.length === 0 ? (
          <div className="flex h-56 items-center justify-center text-sm text-[var(--text-secondary)]">
            No data available
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barData} barSize={12}>
              <CartesianGrid
                strokeDasharray="3 7"
                stroke="var(--border-subtle)"
                vertical={false}
              />
              <XAxis
                dataKey="name"
                stroke="var(--border)"
                tick={{
                  fill: "var(--text-secondary)",
                  fontSize: 11,
                }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                stroke="var(--border)"
                tick={{
                  fill: "var(--text-secondary)",
                  fontSize: 11,
                }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => (metric === "amount" ? `₹${v}` : `${v}%`)}
              />
              <Tooltip
                content={<ChartTooltip />}
                cursor={{ fill: "var(--surface-tertiary)", opacity: 0.5 }}
              />
              <Legend
                wrapperStyle={{
                  fontSize: 11,
                  color: "var(--text-secondary)",
                  paddingTop: 12,
                }}
              />
              <Bar
                dataKey="allocated"
                fill="#6366f1"
                radius={[6, 6, 0, 0]}
              />
              <Bar dataKey="spent" fill="#ef4444" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </motion.div>
  );
};

export default AnalyticsTab;
