import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { Link as RouterLink } from "react-router-dom";
import { FiPlus } from "react-icons/fi";
import PageIntro from "../PageIntro";

/* ── Statement masthead: actions, date and month progress ── */

export const DashboardHeader = () => {
  const today = new Date();
  const dayOfMonth = today.getDate();
  const daysInMonth = new Date(
    today.getFullYear(),
    today.getMonth() + 1,
    0,
  ).getDate();
  const monthProgress = Math.min(100, (dayOfMonth / daysInMonth) * 100);

  return (
    <Box component="div">
      <PageIntro
        title="Overview"
        description="A clear view of your money"
        action={
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <Button
              component={RouterLink}
              to="/private/income"
              startIcon={<FiPlus size={14} />}
              sx={{
                minHeight: 32,
                px: 1.3,
                color: "text.primary",
                fontWeight: 600,
                fontSize: 11.5,
                border: 1,
                borderColor: "divider",
                bgcolor: "background.paper",
                whiteSpace: "nowrap",
                "&:hover": { bgcolor: "action.hover" },
              }}
            >
              Add income
            </Button>
            <Button
              component={RouterLink}
              to="/private/expenses"
              variant="contained"
              startIcon={<FiPlus size={13} />}
              sx={{ minHeight: 32, px: 1.5, fontSize: 11.5, whiteSpace: "nowrap" }}
            >
              Add expense
            </Button>
          </Stack>
        }
      />

      {/* Month progress belongs to the statement, not to a decorative card. */}
      <Stack direction="row" alignItems="center" spacing={1.25} sx={{ mt: 0.6 }}>
        <Typography
          sx={{
            display: { xs: "none", sm: "block" },
            fontSize: 11,
            color: "text.secondary",
            fontVariantNumeric: "tabular-nums",
            whiteSpace: "nowrap",
          }}
        >
          {today.toLocaleDateString("en-IN", {
            weekday: "short",
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </Typography>
        <Box
          aria-hidden
          sx={{
            position: "relative",
            flex: 1,
            height: 1,
            bgcolor: "divider",
          }}
        >
          <Box
            sx={{
              position: "absolute",
              inset: "0 auto 0 0",
              width: `${monthProgress}%`,
              bgcolor: "primary.main",
            }}
          />
          <Box
            sx={{
              position: "absolute",
              left: `${monthProgress}%`,
              top: "50%",
              width: 6,
              height: 6,
              borderRadius: "50%",
              bgcolor: "primary.main",
              transform: "translate(-50%, -50%)",
              boxShadow: "0 0 0 3px var(--background)",
            }}
          />
        </Box>
        <Typography
          sx={{
            fontSize: 10.5,
            color: "text.secondary",
            fontVariantNumeric: "tabular-nums",
            whiteSpace: "nowrap",
          }}
        >
          Day {dayOfMonth} of {daysInMonth}
        </Typography>
      </Stack>
    </Box>
  );
};
