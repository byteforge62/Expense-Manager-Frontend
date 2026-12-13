import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { FiArrowDownRight, FiArrowUpRight, FiTarget } from "react-icons/fi";

// The dashboard opens with one statement band instead of a row of KPI cards:
// the net position at display size, the cash flow rail, then the three totals
// as one stat strip along the bottom.

export const LedgerStatement = ({
  hasActivity,
  netSavings,
  totalIncome,
  totalExpenses,
  savingsRate,
  totalBudget,
  hasFinancialData,
  formatCurrency,
}) => {
  const flowTotal = totalIncome + totalExpenses;
  const incomeShare = flowTotal > 0 ? (totalIncome / flowTotal) * 100 : 0;
  const expenseShare = flowTotal > 0 ? (totalExpenses / flowTotal) * 100 : 0;

  const rows = [
    {
      label: "Income received",
      value: totalIncome,
      note: "Recorded entries",
      color: "var(--positive)",
      icon: <FiArrowUpRight size={16} />,
    },
    {
      label: "Expenses tracked",
      value: totalExpenses,
      note: "Recorded entries",
      color: "var(--negative)",
      icon: <FiArrowDownRight size={16} />,
    },
    {
      label: "Budget planned",
      value: totalBudget,
      note: "Across your budgets",
      color: "var(--primary)",
      icon: <FiTarget size={16} />,
    },
  ];

  return (
    <Box
      component="section"
      aria-labelledby="ledger-statement-heading"
      sx={{
        position: "relative",
        border: 1,
        borderColor: "divider",
        borderRadius: "16px",
        overflow: "hidden",
        background:
          "linear-gradient(135deg, color-mix(in srgb, var(--primary) 12%, var(--background)) 0%, var(--background) 62%)",
        boxShadow: "var(--shadow-panel)",
      }}
    >
      <Box
        aria-hidden
        sx={{
          height: 3,
          background:
            "linear-gradient(90deg, var(--primary) 0%, color-mix(in srgb, var(--primary) 35%, transparent) 55%, transparent 100%)",
        }}
      />

      <Box sx={{ p: { xs: 2, sm: 2.5, md: 3 } }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="baseline"
          spacing={2}
        >
          <Typography
            id="ledger-statement-heading"
            sx={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.09em",
              textTransform: "uppercase",
              color: "text.secondary",
            }}
          >
            Net position
          </Typography>
          <Typography sx={{ fontSize: 10.5, color: "text.secondary" }}>
            This month
          </Typography>
        </Stack>

        <Typography
          sx={{
            mt: 0.75,
            fontFamily: "var(--font-display)",
            fontSize: { xs: "2.3rem", sm: "2.75rem", md: "3.1rem" },
            fontWeight: 700,
            letterSpacing: "-0.05em",
            lineHeight: 1,
            fontVariantNumeric: "tabular-nums",
            color: hasActivity
              ? netSavings >= 0
                ? "text.primary"
                : "var(--negative)"
              : "text.disabled",
          }}
        >
          {hasActivity
            ? `${netSavings < 0 ? "−" : ""}${formatCurrency(Math.abs(netSavings))}`
            : "—"}
        </Typography>

        <Stack
          direction="row"
          alignItems="center"
          spacing={1.25}
          sx={{ mt: 1, flexWrap: "wrap", rowGap: 0.75 }}
        >
          <Typography sx={{ fontSize: 12.5, color: "text.secondary" }}>
            {hasActivity
              ? `${formatCurrency(totalIncome)} income · ${formatCurrency(totalExpenses)} expenses`
              : "Record your first transaction to see your cash flow here."}
          </Typography>

          {hasActivity && (
            <Chip
              size="small"
              label={`${savingsRate}% saved`}
              sx={{
                height: 22,
                fontSize: 10.5,
                fontWeight: 700,
                bgcolor: "var(--accent-sage)",
                color: "success.main",
                "& .MuiChip-label": { px: 1.2 },
              }}
            />
          )}
        </Stack>

        {/* The flow rail: one line, split by what came in and what went out. */}
        <Box
          role={hasActivity ? "img" : undefined}
          aria-label={
            hasActivity
              ? `Recorded cash flow: income ${formatCurrency(totalIncome)}, expenses ${formatCurrency(totalExpenses)}`
              : undefined
          }
          sx={{ mt: 2 }}
        >
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="baseline"
            spacing={2}
          >
            <Typography
              sx={{
                fontSize: 10.5,
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "text.secondary",
              }}
            >
              Cash flow
            </Typography>

            {hasActivity && (
              <Stack direction="row" spacing={2.25}>
                <Stack direction="row" spacing={0.5} alignItems="baseline">
                  <Typography
                    sx={{
                      fontSize: 11.5,
                      fontWeight: 700,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {formatCurrency(totalIncome)}
                  </Typography>
                  <Typography sx={{ fontSize: 10, color: "text.secondary" }}>
                    in
                  </Typography>
                </Stack>
                <Stack direction="row" spacing={0.5} alignItems="baseline">
                  <Typography
                    sx={{
                      fontSize: 11.5,
                      fontWeight: 700,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {formatCurrency(totalExpenses)}
                  </Typography>
                  <Typography sx={{ fontSize: 10, color: "text.secondary" }}>
                    out
                  </Typography>
                </Stack>
              </Stack>
            )}
          </Stack>

          <Box
            sx={{
              mt: 0.85,
              display: "flex",
              gap: "3px",
              height: 8,
              borderRadius: "999px",
              overflow: "hidden",
              bgcolor: "var(--surface-tertiary)",
            }}
          >
            {hasActivity ? (
              <>
                <Box
                  sx={{
                    width: `${incomeShare}%`,
                    background:
                      "linear-gradient(90deg, color-mix(in srgb, var(--positive) 65%, transparent), var(--positive))",
                  }}
                />
                <Box
                  sx={{
                    width: `${expenseShare}%`,
                    background:
                      "linear-gradient(90deg, var(--negative), color-mix(in srgb, var(--negative) 65%, transparent))",
                  }}
                />
              </>
            ) : (
              <Box sx={{ width: "100%", bgcolor: "var(--border-subtle)" }} />
            )}
          </Box>

          {hasActivity ? (
            <Stack
              direction="row"
              justifyContent="space-between"
              sx={{ mt: 0.6 }}
            >
              <Stack direction="row" spacing={0.65} alignItems="center">
                <Box
                  sx={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    bgcolor: "var(--positive)",
                  }}
                />
                <Typography sx={{ fontSize: 10.5, color: "text.secondary" }}>
                  Income
                </Typography>
              </Stack>
              <Stack direction="row" spacing={0.65} alignItems="center">
                <Typography sx={{ fontSize: 10.5, color: "text.secondary" }}>
                  Expenses
                </Typography>
                <Box
                  sx={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    bgcolor: "var(--negative)",
                  }}
                />
              </Stack>
            </Stack>
          ) : (
            <Typography sx={{ mt: 1, fontSize: 11.5, color: "text.secondary" }}>
              Your cash-flow view will take shape as you add activity.
            </Typography>
          )}
        </Box>
      </Box>

      {/* The three totals, as one stat strip under the hero. */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" },
          borderTop: 1,
          borderColor: "divider",
          bgcolor: "color-mix(in srgb, var(--background) 70%, transparent)",
        }}
      >
        {rows.map((row, index) => (
          <Box
            key={row.label}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              px: { xs: 2, md: 2.5 },
              py: 1.5,
              borderTop: { xs: index === 0 ? 0 : 1, sm: 0 },
              borderLeft: { sm: index === 0 ? 0 : 1 },
              borderColor: "divider",
            }}
          >
            <Box
              aria-hidden="true"
              sx={{
                width: 34,
                height: 34,
                flexShrink: 0,
                borderRadius: "10px",
                display: "grid",
                placeItems: "center",
                color: row.color,
                bgcolor: `color-mix(in srgb, ${row.color} 14%, transparent)`,
              }}
            >
              {row.icon}
            </Box>

            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: "0.07em",
                  textTransform: "uppercase",
                  color: "text.secondary",
                }}
                noWrap
              >
                {row.label}
              </Typography>
              <Typography
                sx={{
                  fontFamily: "var(--font-display)",
                  fontSize: { xs: "1.1rem", sm: "1.25rem" },
                  fontWeight: 700,
                  letterSpacing: "-0.03em",
                  lineHeight: 1.2,
                  fontVariantNumeric: "tabular-nums",
                  whiteSpace: "nowrap",
                }}
              >
                {hasFinancialData ? formatCurrency(row.value) : "—"}
              </Typography>
              <Typography
                sx={{ fontSize: 10, color: "text.secondary" }}
                noWrap
              >
                {hasFinancialData ? row.note : "Add a record to get started"}
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
};
