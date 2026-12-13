import { Link as RouterLink } from "react-router-dom";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { FiArrowUpRight, FiPlus } from "react-icons/fi";

import { prefetchRoute } from "../../../routes/prefetch";

// A contents page for the workspace: every page of FinTrack on one ruled
// index, so the dashboard is the only map the user needs. The entries follow
// the sidebar groups so the two never disagree.

const GROUPS = [
  {
    title: "Money",
    items: [
      { label: "Income", note: "Money coming in", to: "/private/income" },
      { label: "Expenses", note: "Money going out", to: "/private/expenses" },
      {
        label: "Transactions",
        note: "Complete statement",
        to: "/private/transactions",
      },
      {
        label: "Import statement",
        note: "Read a bank file",
        to: "/private/import",
      },
      {
        label: "Split & groups",
        note: "Share a cost",
        to: "/private/split-groups",
      },
    ],
  },
  {
    title: "Planning",
    items: [
      {
        label: "Recurring",
        note: "Automatic entries",
        to: "/private/recurring",
      },
      { label: "Budgets", note: "Monthly limits", to: "/private/budget" },
      { label: "Bills", note: "What is due", to: "/private/bills" },
      { label: "Forecast", note: "The next 90 days", to: "/private/forecast" },
      {
        label: "Investments",
        note: "Holdings and returns",
        to: "/private/investments",
      },
      {
        label: "Purchases",
        note: "What you bought",
        to: "/private/purchases",
      },
    ],
  },
  {
    title: "Analysis",
    items: [
      {
        label: "Intelligence",
        note: "Patterns and scores",
        to: "/private/financial-intelligence",
      },
      { label: "Reports", note: "Export and share", to: "/private/reports" },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Settings", note: "Profile and theme", to: "/private/settings" },
    ],
  },
];

// The four writes a statement usually starts with, kept as text links so the
// index stays a page of entries and not a row of buttons.
const CREATE_ACTIONS = [
  { label: "Expense", to: "/private/expenses?action=add" },
  { label: "Income", to: "/private/income?action=add" },
  { label: "Budget", to: "/private/budget?action=add" },
  { label: "Bill", to: "/private/bills" },
  { label: "Purchase", to: "/private/purchases?action=add" },
];

const Group = ({ group, startIndex }) => (
  <Box sx={{ minWidth: 0 }}>
    <Typography
      component="h3"
      sx={{
        pb: 0.45,
        borderBottom: 1,
        borderColor: "divider",
        fontSize: 9.5,
        fontWeight: 700,
        letterSpacing: "0.1em",
        textTransform: "uppercase",
        color: "text.secondary",
      }}
    >
      {group.title}
    </Typography>

    <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
      {group.items.map((item, index) => (
        <Box component="li" key={item.to}>
          <Box
            component={RouterLink}
            to={item.to}
            onMouseEnter={() => prefetchRoute(item.to)}
            onFocus={() => prefetchRoute(item.to)}
            sx={{
              display: "grid",
              gridTemplateColumns: "18px minmax(0, 1fr) 12px",
              columnGap: 0.75,
              alignItems: "center",
              py: 0.55,
              borderBottom: 1,
              borderColor: "divider",
              color: "text.primary",
              textDecoration: "none",
              transition: "color 140ms ease",
              "&:hover, &:focus-visible": { color: "primary.main" },
              "&:hover .contents-arrow, &:focus-visible .contents-arrow": {
                opacity: 1,
              },
            }}
          >
            <Typography
              sx={{
                fontSize: 9.5,
                color: "text.secondary",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {String(startIndex + index + 1).padStart(2, "0")}
            </Typography>

            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{ fontSize: 12, fontWeight: 600, lineHeight: 1.25 }}
                noWrap
              >
                {item.label}
              </Typography>
              <Typography
                sx={{ fontSize: 10, color: "text.secondary", lineHeight: 1.3 }}
                noWrap
              >
                {item.note}
              </Typography>
            </Box>

            <Box
              className="contents-arrow"
              sx={{
                display: "flex",
                opacity: 0.25,
                transition: "opacity 140ms ease",
              }}
            >
              <FiArrowUpRight size={11} aria-hidden="true" />
            </Box>
          </Box>
        </Box>
      ))}
    </Box>
  </Box>
);

export const WorkspaceIndex = () => (
  <Box
    component="section"
    aria-labelledby="workspace-contents-heading"
    sx={{ borderTop: 1, borderColor: "divider", pt: 1 }}
  >
    <Stack
      direction={{ xs: "column", sm: "row" }}
      justifyContent="space-between"
      alignItems={{ xs: "flex-start", sm: "baseline" }}
      spacing={{ xs: 0.75, sm: 2 }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography
          id="workspace-contents-heading"
          component="h2"
          sx={{
            fontFamily: "var(--font-display)",
            fontSize: "0.98rem",
            fontWeight: 700,
            letterSpacing: "-0.02em",
          }}
        >
          Contents
        </Typography>
        <Typography sx={{ mt: 0.15, fontSize: 11, color: "text.secondary" }}>
          Every part of FinTrack, one step from here
        </Typography>
      </Box>

      <Stack
        direction="row"
        aria-label="New entries"
        sx={{ flexWrap: "wrap", columnGap: 1.75, rowGap: 0.25 }}
      >
        {CREATE_ACTIONS.map((action) => (
          <Box
            component={RouterLink}
            key={action.to}
            to={action.to}
            onMouseEnter={() => prefetchRoute(action.to)}
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 0.4,
              minHeight: 40,
              fontSize: 11.5,
              fontWeight: 600,
              color: "text.secondary",
              textDecoration: "none",
              whiteSpace: "nowrap",
              "&:hover, &:focus-visible": { color: "primary.main" },
            }}
          >
            <FiPlus size={11} aria-hidden="true" />
            {action.label}
          </Box>
        ))}
      </Stack>
    </Stack>

    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "minmax(0, 1fr)",
          sm: "repeat(2, minmax(0, 1fr))",
          lg: "repeat(3, minmax(0, 1fr))",
        },
        columnGap: { xs: 0, sm: 2.5 },
        rowGap: { xs: 1.25, lg: 0 },
        mt: 0.75,
      }}
    >
      <Group group={GROUPS[0]} startIndex={0} />
      <Group group={GROUPS[1]} startIndex={5} />

      <Stack
        direction={{ sm: "row", lg: "column" }}
        spacing={{ sm: 2.5, lg: 1.25 }}
        sx={{ gridColumn: { sm: "1 / -1", lg: "auto" }, minWidth: 0 }}
      >
        <Box sx={{ flex: { sm: 1 }, minWidth: 0 }}>
          <Group group={GROUPS[2]} startIndex={11} />
        </Box>
        <Box sx={{ flex: { sm: 1 }, minWidth: 0 }}>
          <Group group={GROUPS[3]} startIndex={13} />
        </Box>
      </Stack>
    </Box>
  </Box>
);

export default WorkspaceIndex;
