import { useState } from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FiArrowUpRight, FiTrendingDown, FiTrendingUp } from "react-icons/fi";

import { SectionHeader } from "./SectionHeader";

const TABS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "budgets", label: "Budgets" },
  { id: "investments", label: "Investments" },
  { id: "reports", label: "Reports" },
];

const labelSx = { fontSize: 11.5, color: "var(--pub-quiet)" };
const tabular = { fontVariantNumeric: "tabular-nums" };

const Screen = ({ title, children }) => (
  <Box
    sx={{
      borderRadius: "14px",
      border: "1px solid var(--pub-hair)",
      bgcolor: "var(--pub-surface)",
      overflow: "hidden",
      boxShadow: "0 34px 70px -48px rgba(15, 23, 42, 0.6)",
    }}
  >
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      sx={{
        px: { xs: 2, sm: 2.5 },
        py: 1.4,
        borderBottom: "1px solid var(--pub-hair)",
        bgcolor: "var(--pub-surface-alt)",
      }}
    >
      <Stack direction="row" spacing={0.6} alignItems="center">
        {["var(--pub-negative)", "var(--pub-accent)", "var(--pub-positive)"].map((color) => (
          <Box
            key={color}
            sx={{ width: 7, height: 7, borderRadius: "50%", bgcolor: color, opacity: 0.7 }}
          />
        ))}
        <Typography sx={{ ml: 1, fontSize: 11.5, fontWeight: 600, color: "var(--pub-fg)" }}>
          {title}
        </Typography>
      </Stack>
      <Typography sx={labelSx}>Example data</Typography>
    </Stack>

    <Box sx={{ p: { xs: 2, sm: 2.5 }, minHeight: { xs: 300, sm: 330 } }}>{children}</Box>
  </Box>
);

const StatCell = ({ label, value, tone }) => (
  <Box sx={{ minWidth: 0 }}>
    <Typography sx={{ fontSize: 10.5, color: "var(--pub-quiet)" }}>{label}</Typography>
    <Typography
      sx={{
        mt: 0.5,
        fontFamily: "var(--font-display)",
        fontSize: { xs: "1.05rem", sm: "1.2rem" },
        fontWeight: 700,
        letterSpacing: "-0.035em",
        color: tone || "var(--pub-fg)",
        ...tabular,
      }}
    >
      {value}
    </Typography>
  </Box>
);

const DashboardPanel = () => (
  <Screen title="Overview · October">
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
        columnGap: 2,
        pb: 2,
        borderBottom: "1px solid var(--pub-hair)",
      }}
    >
      <StatCell label="Income" value="₹68,000" tone="var(--pub-positive)" />
      <StatCell label="Expenses" value="₹25,820" tone="var(--pub-negative)" />
      <StatCell label="Net" value="₹42,180" />
    </Box>

    <Box sx={{ mt: 2 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="baseline">
        <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "var(--pub-fg)" }}>
          Daily spending
        </Typography>
        <Typography sx={labelSx}>1–27 Oct</Typography>
      </Stack>

      <Box sx={{ mt: 1.25, height: 64 }}>
        <Box
          component={motion.svg}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          viewBox="0 0 300 64"
          preserveAspectRatio="none"
          sx={{ width: "100%", height: "100%", display: "block" }}
        >
          <motion.path
            d="M0 50 L30 44 L60 47 L90 34 L120 38 L150 26 L180 30 L210 18 L240 22 L270 12 L300 16"
            fill="none"
            stroke="var(--pub-accent)"
            strokeWidth="2"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, ease: "easeOut" }}
          />
          <motion.path
            d="M0 50 L30 44 L60 47 L90 34 L120 38 L150 26 L180 30 L210 18 L240 22 L270 12 L300 16 L300 64 L0 64 Z"
            fill="var(--pub-accent)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.07 }}
            transition={{ duration: 0.9, delay: 0.4 }}
          />
        </Box>
      </Box>
    </Box>

    <Box sx={{ mt: 1.5 }}>
      {[
        { name: "Groceries", meta: "Food · 05 Oct", amount: "−₹3,240", down: true },
        { name: "Salary", meta: "Income · 01 Oct", amount: "+₹68,000", down: false },
      ].map((row) => (
        <Stack
          key={row.name}
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ py: 0.9, borderTop: "1px solid var(--pub-hair)" }}
        >
          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 600, color: "var(--pub-fg)" }}>
              {row.name}
            </Typography>
            <Typography sx={{ fontSize: 10.5, color: "var(--pub-quiet)" }}>{row.meta}</Typography>
          </Box>
          <Typography
            sx={{
              fontSize: 12,
              fontWeight: 600,
              ...tabular,
              color: row.down ? "var(--pub-negative)" : "var(--pub-positive)",
            }}
          >
            {row.amount}
          </Typography>
        </Stack>
      ))}
    </Box>
  </Screen>
);

const BUDGET_ROWS = [
  { name: "Groceries", spent: 8800, limit: 12000 },
  { name: "Transport", spent: 3150, limit: 2750 },
  { name: "Eating out", spent: 2400, limit: 6000 },
];

const inr = (value) => `₹${value.toLocaleString("en-IN")}`;

const BudgetsPanel = () => (
  <Screen title="Budgets · October">
    {BUDGET_ROWS.map((row, index) => {
      const over = row.spent > row.limit;
      const pct = Math.min(100, Math.round((row.spent / row.limit) * 100));

      return (
        <Box
          key={row.name}
          sx={{ py: 1.6, borderTop: index === 0 ? "none" : "1px solid var(--pub-hair)" }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="baseline">
            <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "var(--pub-fg)" }}>
              {row.name}
            </Typography>
            <Typography
              sx={{
                fontSize: 11.5,
                fontWeight: 600,
                color: over ? "var(--pub-negative)" : "var(--pub-muted)",
                ...tabular,
              }}
            >
              {over ? `${inr(row.spent - row.limit)} over` : `${inr(row.limit - row.spent)} left`}
            </Typography>
          </Stack>

          <Stack direction="row" justifyContent="space-between" sx={{ mt: 0.7, mb: 0.6 }}>
            <Typography sx={{ fontSize: 10.5, color: "var(--pub-quiet)" }}>
              {inr(row.spent)} spent
            </Typography>
            <Typography sx={{ fontSize: 10.5, color: "var(--pub-quiet)" }}>
              Limit {inr(row.limit)}
            </Typography>
          </Stack>

          <Box
            sx={{
              height: 5,
              borderRadius: "999px",
              bgcolor: "var(--pub-lavender)",
              overflow: "hidden",
            }}
          >
            <Box
              component={motion.div}
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.08 * index }}
              sx={{
                height: "100%",
                borderRadius: "inherit",
                bgcolor: over ? "var(--pub-negative)" : "var(--pub-accent)",
              }}
            />
          </Box>
        </Box>
      );
    })}

    <Typography sx={{ mt: 2, fontSize: 11, color: "var(--pub-quiet)" }}>
      Limits are yours to set. Overspending is shown, never hidden.
    </Typography>
  </Screen>
);

const HOLDINGS = [
  { name: "NIFTYBEES", meta: "NSE · 42 units", value: "₹11,340", change: "+₹860", up: true },
  { name: "Parag Parikh Flexi Cap", meta: "Fund · 128.4 units", value: "₹9,420", change: "+₹1,120", up: true },
  { name: "HDFCBANK", meta: "NSE · 12 units", value: "₹19,860", change: "−₹240", up: false },
];

const InvestmentsPanel = () => (
  <Screen title="Portfolio · today">
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
        columnGap: 2,
        pb: 2,
        borderBottom: "1px solid var(--pub-hair)",
      }}
    >
      <StatCell label="Invested" value="₹38,900" />
      <StatCell label="Current" value="₹40,620" />
      <StatCell label="Unrealised" value="+₹1,720" tone="var(--pub-positive)" />
    </Box>

    <Box sx={{ mt: 1 }}>
      {HOLDINGS.map((holding) => (
        <Stack
          key={holding.name}
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ py: 1.15, borderTop: "1px solid var(--pub-hair)" }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontSize: 12, fontWeight: 600, color: "var(--pub-fg)" }}>
              {holding.name}
            </Typography>
            <Typography sx={{ fontSize: 10.5, color: "var(--pub-quiet)" }}>{holding.meta}</Typography>
          </Box>
          <Stack direction="row" spacing={1.2} alignItems="center">
            <Typography sx={{ fontSize: 12, color: "var(--pub-fg)", ...tabular }}>
              {holding.value}
            </Typography>
            <Stack direction="row" spacing={0.4} alignItems="center">
              {holding.up ? (
                <FiTrendingUp size={12} color="var(--pub-positive)" />
              ) : (
                <FiTrendingDown size={12} color="var(--pub-negative)" />
              )}
              <Typography
                sx={{
                  fontSize: 11,
                  fontWeight: 600,
                  ...tabular,
                  color: holding.up ? "var(--pub-positive)" : "var(--pub-negative)",
                }}
              >
                {holding.change}
              </Typography>
            </Stack>
          </Stack>
        </Stack>
      ))}
    </Box>

    <Typography sx={{ mt: 1.5, fontSize: 10.5, color: "var(--pub-quiet)" }}>
      Quotes from NSE/BSE and mutual fund NAVs are cached server-side. Every buy
      and sell is kept as a dated trade.
    </Typography>
  </Screen>
);

const ReportsPanel = () => (
  <Screen title="Reports · October 2026">
    <Stack direction="row" spacing={2.5} alignItems="flex-start">
      <Box
        sx={{
          position: "relative",
          width: { xs: 108, sm: 132 },
          flexShrink: 0,
          aspectRatio: "1 / 1.32",
          borderRadius: "8px",
          border: "1px solid var(--pub-hair)",
          bgcolor: "var(--pub-surface-alt)",
          p: 1.5,
          overflow: "hidden",
        }}
      >
        <Box sx={{ fontSize: 8, fontWeight: 700, color: "var(--pub-accent)", letterSpacing: "0.08em" }}>
          FINTRACK
        </Box>
        <Box sx={{ mt: 0.8, fontSize: 7, color: "var(--pub-quiet)" }}>October statement</Box>
        {[70, 92, 84, 60, 88, 74].map((width, index) => (
          <Box
            key={width + index}
            sx={{
              mt: 0.9,
              height: 3,
              width: `${width}%`,
              borderRadius: "999px",
              bgcolor: index === 0 ? "var(--pub-accent)" : "var(--pub-hair)",
              opacity: index === 0 ? 0.7 : 1,
            }}
          />
        ))}
        <Box
          sx={{
            position: "absolute",
            bottom: 8,
            right: 8,
            px: 0.7,
            py: 0.2,
            borderRadius: "4px",
            fontSize: 6.5,
            fontWeight: 700,
            letterSpacing: "0.06em",
            color: "#ffffff",
            bgcolor: "var(--pub-negative)",
          }}
        >
          PDF
        </Box>
      </Box>

      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "var(--pub-fg)" }}>
          Monthly statement
        </Typography>
        <Typography sx={{ mt: 0.6, fontSize: 11.5, lineHeight: 1.65, color: "var(--pub-muted)" }}>
          Generated from your recorded income, expenses and categories. Pick the
          month and download it — no formatting work.
        </Typography>

        <Stack spacing={0.85} sx={{ mt: 1.6 }}>
          {["Income and expense totals", "Category breakdown", "Transaction list"].map((line) => (
            <Stack key={line} direction="row" spacing={0.8} alignItems="center">
              <Box sx={{ width: 4, height: 4, borderRadius: "50%", bgcolor: "var(--pub-accent)" }} />
              <Typography sx={{ fontSize: 11, color: "var(--pub-muted)" }}>{line}</Typography>
            </Stack>
          ))}
        </Stack>

        <Stack direction="row" spacing={0.6} alignItems="center" sx={{ mt: 2 }}>
          <FiArrowUpRight size={13} color="var(--pub-accent)" />
          <Typography sx={{ fontSize: 10.5, color: "var(--pub-quiet)" }}>
            Available in the Reports screen
          </Typography>
        </Stack>
      </Box>
    </Stack>
  </Screen>
);

const PANELS = {
  dashboard: DashboardPanel,
  budgets: BudgetsPanel,
  investments: InvestmentsPanel,
  reports: ReportsPanel,
};

/**
 * --- PRODUCT TOUR ---
 * Four real surfaces, one at a time. Tabs swap content through AnimatePresence
 * so the two states cross-fade instead of snapping, and the marker itself
 * slides with a shared layout id.
 */
export const ProductTour = () => {
  const [active, setActive] = useState("dashboard");
  const reduceMotion = useReducedMotion();
  const Panel = PANELS[active];

  return (
    <Box
      component="section"
      id="tour"
      sx={{
        bgcolor: "var(--pub-surface)",
        px: "var(--pub-gutter)",
        py: { xs: 7, md: 10 },
        borderTop: "1px solid var(--pub-hair)",
        borderBottom: "1px solid var(--pub-hair)",
      }}
    >
      <Box
        sx={{
          maxWidth: "var(--pub-max)",
          mx: "auto",
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "0.92fr 1.08fr" },
          columnGap: { lg: 7 },
          rowGap: 4,
          alignItems: "center",
        }}
      >
        <Box>
          <SectionHeader
            eyebrow="Product tour"
            title="Look around before you sign up."
            body="Switch between the screens that do the work. Everything below is a labelled example built from the same components as the live app."
          />

          <Box
            role="tablist"
            aria-label="Product screens"
            sx={{
              mt: 3.5,
              display: "flex",
              flexWrap: "wrap",
              gap: 1,
            }}
          >
            {TABS.map((tab) => {
              const isActive = tab.id === active;

              return (
                <Box
                  key={tab.id}
                  component="button"
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`tour-panel-${tab.id}`}
                  id={`tour-tab-${tab.id}`}
                  onClick={() => setActive(tab.id)}
                  sx={{
                    position: "relative",
                    px: 1.9,
                    py: 1,
                    borderRadius: "999px",
                    border: "1px solid",
                    borderColor: isActive ? "transparent" : "var(--pub-hair)",
                    bgcolor: "transparent",
                    color: isActive ? "#ffffff" : "var(--pub-muted)",
                    fontFamily: "var(--font-sans)",
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: "pointer",
                    transition: "color 220ms ease, border-color 220ms ease",
                    "&:hover": {
                      borderColor: isActive
                        ? "transparent"
                        : "color-mix(in srgb, var(--pub-accent) 40%, var(--pub-hair))",
                      color: isActive ? "#ffffff" : "var(--pub-fg)",
                    },
                  }}
                >
                  {isActive && (
                    <Box
                      component={motion.span}
                      layoutId="pub-tour-marker"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      sx={{
                        position: "absolute",
                        inset: 0,
                        borderRadius: "999px",
                        bgcolor: "var(--pub-accent)",
                      }}
                    />
                  )}
                  <Box component="span" sx={{ position: "relative", zIndex: 1 }}>
                    {tab.label}
                  </Box>
                </Box>
              );
            })}
          </Box>

          <Typography sx={{ mt: 2.5, fontSize: 12, color: "var(--pub-quiet)", maxWidth: 380 }}>
            Figures are illustrative. The live app shows your own records and,
            for investments, real cached market quotes.
          </Typography>
        </Box>

        <Box
          role="tabpanel"
          id={`tour-panel-${active}`}
          aria-labelledby={`tour-tab-${active}`}
          sx={{ position: "relative", minHeight: { xs: 360, sm: 390 } }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <Box
              key={active}
              component={motion.div}
              initial={reduceMotion ? false : { opacity: 0, y: 14, scale: 0.992 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.994 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
              {Panel ? <Panel /> : null}
            </Box>
          </AnimatePresence>
        </Box>
      </Box>
    </Box>
  );
};
