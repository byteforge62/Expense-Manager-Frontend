import { Link as RouterLink } from "react-router-dom";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import {
  FiBarChart2,
  FiCalendar,
  FiCpu,
  FiFileText,
  FiList,
  FiPieChart,
  FiPlus,
  FiRepeat,
  FiSettings,
  FiShoppingBag,
  FiTarget,
  FiTrendingDown,
  FiTrendingUp,
  FiUpload,
  FiUsers,
} from "react-icons/fi";

import { prefetchRoute } from "../../../routes/prefetch";

// A launcher for the whole workspace: every page of FinTrack as one icon
// tile, so the dashboard is the only map the user needs. The order follows
// the sidebar groups so the two never disagree.

const FEATURES = [
  {
    label: "Income",
    note: "Money coming in",
    to: "/private/income",
    icon: <FiTrendingUp size={15} />,
  },
  {
    label: "Expenses",
    note: "Money going out",
    to: "/private/expenses",
    icon: <FiTrendingDown size={15} />,
  },
  {
    label: "Transactions",
    note: "Complete statement",
    to: "/private/transactions",
    icon: <FiList size={15} />,
  },
  {
    label: "Import statement",
    note: "Read a bank file",
    to: "/private/import",
    icon: <FiUpload size={15} />,
  },
  {
    label: "Split & groups",
    note: "Share a cost",
    to: "/private/split-groups",
    icon: <FiUsers size={15} />,
  },
  {
    label: "Recurring",
    note: "Automatic entries",
    to: "/private/recurring",
    icon: <FiRepeat size={15} />,
  },
  {
    label: "Budgets",
    note: "Monthly limits",
    to: "/private/budget",
    icon: <FiTarget size={15} />,
  },
  {
    label: "Bills",
    note: "What is due",
    to: "/private/bills",
    icon: <FiCalendar size={15} />,
  },
  {
    label: "Forecast",
    note: "The next 90 days",
    to: "/private/forecast",
    icon: <FiBarChart2 size={15} />,
  },
  {
    label: "Investments",
    note: "Holdings and returns",
    to: "/private/investments",
    icon: <FiPieChart size={15} />,
  },
  {
    label: "Purchases",
    note: "What you bought",
    to: "/private/purchases",
    icon: <FiShoppingBag size={15} />,
  },
  {
    label: "Intelligence",
    note: "Patterns and scores",
    to: "/private/financial-intelligence",
    icon: <FiCpu size={15} />,
  },
  {
    label: "Reports",
    note: "Export and share",
    to: "/private/reports",
    icon: <FiFileText size={15} />,
  },
  {
    label: "Settings",
    note: "Profile and theme",
    to: "/private/settings",
    icon: <FiSettings size={15} />,
  },
];

// The writes the masthead does not already offer.
const CREATE_ACTIONS = [
  { label: "Budget", to: "/private/budget?action=add" },
  { label: "Bill", to: "/private/bills" },
  { label: "Purchase", to: "/private/purchases?action=add" },
];

export const WorkspaceIndex = () => (
  <Box
    component="section"
    aria-labelledby="workspace-contents-heading"
    sx={{ borderTop: 1, borderColor: "divider", pt: 1 }}
  >
    <Stack
      direction={{ xs: "column", sm: "row" }}
      justifyContent="space-between"
      alignItems={{ xs: "flex-start", sm: "center" }}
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
          All features
        </Typography>
        <Typography sx={{ mt: 0.15, fontSize: 11, color: "text.secondary" }}>
          Every part of FinTrack, one tap from here
        </Typography>
      </Box>

      <Stack
        direction="row"
        aria-label="New entries"
        sx={{ flexWrap: "wrap", columnGap: 0.75, rowGap: 0.75 }}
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
              gap: 0.5,
              minHeight: 34,
              px: 1.1,
              border: 1,
              borderColor: "divider",
              borderRadius: "8px",
              bgcolor: "background.paper",
              color: "text.secondary",
              fontSize: 11.5,
              fontWeight: 600,
              textDecoration: "none",
              whiteSpace: "nowrap",
              transition: "color 140ms ease, border-color 140ms ease",
              "&:hover, &:focus-visible": {
                color: "primary.main",
                borderColor: "primary.main",
              },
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
          xs: "repeat(2, minmax(0, 1fr))",
          md: "repeat(3, minmax(0, 1fr))",
          xl: "repeat(4, minmax(0, 1fr))",
        },
        gap: { xs: 0.75, md: 1 },
        mt: 1,
      }}
    >
      {FEATURES.map((item) => (
        <Box
          component={RouterLink}
          key={item.to}
          to={item.to}
          onMouseEnter={() => prefetchRoute(item.to)}
          onFocus={() => prefetchRoute(item.to)}
          sx={{
            display: "grid",
            gridTemplateColumns: "32px minmax(0, 1fr)",
            alignItems: "center",
            columnGap: 1.1,
            minHeight: 56,
            p: 1,
            border: 1,
            borderColor: "divider",
            borderRadius: "10px",
            bgcolor: "background.paper",
            color: "text.primary",
            textDecoration: "none",
            transition:
              "border-color 140ms ease, background-color 140ms ease, transform 140ms ease",
            "& .feature-icon": {
              bgcolor: "var(--surface-secondary)",
              color: "primary.main",
              transition: "background-color 140ms ease, color 140ms ease",
            },
            "&:hover, &:focus-visible": {
              borderColor: "primary.main",
              bgcolor: "action.hover",
            },
            "&:hover .feature-icon, &:focus-visible .feature-icon": {
              bgcolor: "primary.main",
              color: "primary.contrastText",
            },
          }}
        >
          <Box
            className="feature-icon"
            aria-hidden="true"
            sx={{
              width: 32,
              height: 32,
              borderRadius: "8px",
              display: "grid",
              placeItems: "center",
            }}
          >
            {item.icon}
          </Box>

          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{ fontSize: 12.5, fontWeight: 600, lineHeight: 1.25 }}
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
        </Box>
      ))}
    </Box>
  </Box>
);

export default WorkspaceIndex;
