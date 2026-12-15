import {
  ComposedChart,
  Area,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";

/* ── One analysis sheet: trend, category ring and the inflow/outflow balance ── */

const COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-1)",
  "var(--chart-2)",
];

const compactINR = (value) => {
  const amount = Number(value || 0);

  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${Math.round(amount / 1000)}k`;
  return `₹${amount}`;
};

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;

  return (
    <Paper
      sx={{
        px: 1.5,
        py: 1.1,
        border: 1,
        borderColor: "divider",
        borderRadius: "8px",
        bgcolor: "background.paper",
        boxShadow: "var(--shadow-panel)",
      }}
    >
      <Typography sx={{ fontSize: 10.5, color: "text.secondary" }}>
        {label}
      </Typography>
      <Typography
        sx={{
          fontSize: 13,
          fontWeight: 600,
          color: "text.primary",
          mt: 0.2,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        ₹{payload[0].value?.toLocaleString("en-IN")}
      </Typography>
    </Paper>
  );
};

const SectionHead = ({ title, subtitle, aside }) => (
  <Stack
    direction="row"
    justifyContent="space-between"
    alignItems="baseline"
    spacing={2}
  >
    <Box sx={{ minWidth: 0 }}>
      <Typography component="h3" sx={{ fontSize: 12.5, fontWeight: 600 }}>
        {title}
      </Typography>
      <Typography sx={{ fontSize: 11, color: "text.secondary", mt: 0.15 }}>
        {subtitle}
      </Typography>
    </Box>
    {aside}
  </Stack>
);

const axisTick = { fill: "var(--text-muted)", fontSize: 9.5, fontWeight: 500 };

// A dot only where money actually moved, so quiet days stay quiet.
const TrendDot = ({ cx, cy, payload }) => {
  if (!payload?.amount) return null;

  return (
    <circle
      cx={cx}
      cy={cy}
      r={2.6}
      fill="var(--card)"
      stroke="var(--primary)"
      strokeWidth={1.6}
    />
  );
};

const TrendBlock = ({ data }) => {
  const amounts = (data || []).map((day) => Number(day.amount) || 0);
  const peak = amounts.length ? Math.max(...amounts) : 0;
  const average = amounts.length
    ? amounts.reduce((sum, value) => sum + value, 0) / amounts.length
    : 0;
  const hasSpend = peak > 0;

  return (
    <Box>
      <SectionHead
        title="Spending trend"
        subtitle="Expenses over the last 30 days"
        aside={
          <Stack direction="row" alignItems="center" spacing={0.75}>
            <Box
              aria-hidden="true"
              sx={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                bgcolor: "var(--primary)",
                boxShadow: "0 0 0 3px color-mix(in srgb, var(--primary) 18%, transparent)",
              }}
            />
            <Typography
              sx={{ fontSize: 10, color: "text.secondary", whiteSpace: "nowrap" }}
            >
              Daily total
            </Typography>
          </Stack>
        }
      />

      <Box
        sx={{
          mt: 1,
          ml: -1,
          borderRadius: "12px",
          background:
            "linear-gradient(180deg, color-mix(in srgb, var(--primary) 6%, transparent) 0%, transparent 72%)",
        }}
      >
        <ResponsiveContainer width="100%" height={128}>
          <ComposedChart
            data={data}
            margin={{ top: 12, right: 10, left: -6, bottom: 0 }}
          >
            <defs>
              <linearGradient id="spendingAreaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.34} />
                <stop offset="65%" stopColor="var(--chart-2)" stopOpacity={0.1} />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="spendingBarFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.55} />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.12} />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="2 7"
              stroke="var(--border-subtle)"
              vertical={false}
            />
            <XAxis
              dataKey="date"
              tick={axisTick}
              axisLine={false}
              tickLine={false}
              interval={4}
              dy={6}
            />
            <YAxis
              tick={axisTick}
              axisLine={false}
              tickLine={false}
              tickFormatter={compactINR}
              width={46}
              tickCount={3}
            />
            <Tooltip
              content={<ChartTooltip />}
              cursor={{
                stroke: "var(--border-medium)",
                strokeDasharray: "3 3",
                strokeWidth: 1,
              }}
            />

            {hasSpend && average > 0 && (
              <ReferenceLine
                y={average}
                stroke="var(--primary)"
                strokeOpacity={0.35}
                strokeDasharray="4 5"
              />
            )}

            {/* Soft daily columns sit under the curve, like a light histogram */}
            <Bar
              dataKey="amount"
              fill="url(#spendingBarFill)"
              radius={[3, 3, 0, 0]}
              maxBarSize={7}
              isAnimationActive={false}
            />

            <Area
              type="monotone"
              dataKey="amount"
              stroke="none"
              fill="url(#spendingAreaFill)"
              isAnimationActive={false}
            />

            <Line
              type="monotone"
              dataKey="amount"
              stroke="var(--primary)"
              strokeWidth={2.25}
              dot={<TrendDot />}
              activeDot={{
                r: 4,
                fill: "var(--card)",
                stroke: "var(--primary)",
                strokeWidth: 2,
              }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </Box>

      <Stack
        direction="row"
        justifyContent="space-between"
        sx={{ mt: 0.25, px: 0.25 }}
      >
        <Typography sx={{ fontSize: 10, color: "text.secondary" }}>
          {hasSpend
            ? `Peak ${compactINR(peak)} · Avg ${compactINR(Math.round(average))}/day`
            : "No spending recorded in this window"}
        </Typography>
        <Typography sx={{ fontSize: 10, color: "text.disabled" }}>
          Dashed line marks the daily average
        </Typography>
      </Stack>
    </Box>
  );
};

const CategoryBlock = ({ data }) => {
  const total = data.reduce((sum, item) => sum + Number(item.value || 0), 0);

  return (
    <Box>
      <SectionHead
        title="Spending by category"
        subtitle="Where this month went"
        aside={
          <Typography
            sx={{ fontSize: 10, color: "text.secondary", whiteSpace: "nowrap" }}
          >
            All recorded
          </Typography>
        }
      />

      <Box sx={{ position: "relative", mt: 0.25 }}>
        <ResponsiveContainer width="100%" height={52}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              outerRadius={36}
              innerRadius={26}
              paddingAngle={2}
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell
                  key={entry.name || index}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            pointerEvents: "none",
          }}
        >
          <Box sx={{ textAlign: "center" }}>
            <Typography sx={{ fontSize: 9, color: "text.secondary" }}>
              Recorded
            </Typography>
            <Typography
              sx={{
                fontSize: 12.5,
                fontWeight: 700,
                letterSpacing: "-0.02em",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {compactINR(total)}
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          columnGap: 1.5,
          rowGap: 0.5,
          mt: 0.5,
        }}
      >
        {data.slice(0, 3).map((item, index) => (
          <Stack
            key={item.name || index}
            direction="row"
            spacing={0.4}
            alignItems="center"
          >
            <Box
              sx={{
                width: 6,
                height: 6,
                borderRadius: "2px",
                bgcolor: COLORS[index % COLORS.length],
                flexShrink: 0,
              }}
            />
            <Typography
              sx={{ fontSize: 9.5, color: "text.secondary" }}
              noWrap
            >
              {item.name}{" "}
              {total > 0 ? Math.round((item.value / total) * 100) : 0}%
            </Typography>
          </Stack>
        ))}
      </Box>
    </Box>
  );
};

const BalanceBlock = ({ totalIncome, totalExpenses }) => {
  const total = totalIncome + totalExpenses;
  const incomeShare = total > 0 ? (totalIncome / total) * 100 : 0;
  const expenseShare = total > 0 ? (totalExpenses / total) * 100 : 0;

  return (
    <Box>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="baseline"
        spacing={1}
      >
        <Typography component="h3" sx={{ fontSize: 12.5, fontWeight: 600 }}>
          Inflow and outflow
        </Typography>
        <Typography sx={{ fontSize: 10, color: "text.secondary", whiteSpace: "nowrap" }}>
          Income against expenses
        </Typography>
      </Stack>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1}
        sx={{ mt: 0.5 }}
      >
        {[
          {
            label: "Income",
            value: totalIncome,
            share: incomeShare,
            color: "var(--positive)",
            tint: "var(--positive)",
          },
          {
            label: "Expenses",
            value: totalExpenses,
            share: expenseShare,
            color: "var(--negative)",
            tint: "var(--negative)",
          },
        ].map((row) => (
          <Box key={row.label} sx={{ flex: 1 }}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="baseline"
              sx={{ mb: 0.2 }}
            >
              <Typography sx={{ fontSize: 10.5, color: "text.secondary" }}>
                {row.label}
              </Typography>
              <Typography
                sx={{
                  fontSize: 11,
                  color: "text.secondary",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {compactINR(row.value)}
              </Typography>
            </Stack>
            <Box
              sx={{
                height: 6,
                borderRadius: 99,
                bgcolor: "var(--surface-tertiary)",
                overflow: "hidden",
              }}
            >
              <Box
                sx={{
                  width: `${Math.max(row.share, row.value > 0 ? 3 : 0)}%`,
                  height: "100%",
                  borderRadius: 99,
                  background: `linear-gradient(90deg, color-mix(in srgb, ${row.tint} 65%, transparent) 0%, ${row.tint} 100%)`,
                  boxShadow: `0 0 10px color-mix(in srgb, ${row.tint} 35%, transparent)`,
                }}
              />
            </Box>
          </Box>
        ))}
      </Stack>
    </Box>
  );
};

export const AnalysisSheet = ({
  trendData = [],
  totalIncome = 0,
  totalExpenses = 0,
  categoryData = [],
}) => {
  const hasCategories = categoryData.length > 0;

  return (
    <Box
      component="section"
      aria-labelledby="analysis-heading"
      sx={{ borderTop: 1, borderColor: "divider", pt: 0.85 }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="baseline"
        sx={{ mb: 0.25 }}
      >
        <Typography
          id="analysis-heading"
          component="h2"
          sx={{
            fontFamily: "var(--font-display)",
            fontSize: "0.98rem",
            fontWeight: 700,
            letterSpacing: "-0.02em",
          }}
        >
          Analysis
        </Typography>
        <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
          The shape behind the numbers
        </Typography>
      </Stack>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            md: hasCategories
              ? "minmax(0, 1.5fr) minmax(0, 0.85fr)"
              : "minmax(0, 1fr)",
          },
          columnGap: 2.5,
          rowGap: 1.25,
          alignItems: "start",
        }}
      >
        <TrendBlock data={trendData} />
        {hasCategories && <CategoryBlock data={categoryData} />}
      </Box>

      <Box sx={{ mt: 0.75, pt: 0.75, borderTop: 1, borderColor: "divider" }}>
        <BalanceBlock totalIncome={totalIncome} totalExpenses={totalExpenses} />
      </Box>
    </Box>
  );
};
