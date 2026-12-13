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

// A dock for the whole workspace: every page of FinTrack as one icon key,
// seven to a row, so the dashboard is the only map the user needs. Each group
// of pages keeps its own tint so the dock has colour without noise.

const FEATURES = [
  {
    label: "Income",
    to: "/private/income",
    icon: <FiTrendingUp size={17} />,
    tone: "var(--positive)",
  },
  {
    label: "Expenses",
    to: "/private/expenses",
    icon: <FiTrendingDown size={17} />,
    tone: "var(--positive)",
  },
  {
    label: "Transactions",
    to: "/private/transactions",
    icon: <FiList size={17} />,
    tone: "var(--positive)",
  },
  {
    label: "Import statement",
    to: "/private/import",
    icon: <FiUpload size={17} />,
    tone: "var(--positive)",
  },
  {
    label: "Split & groups",
    to: "/private/split-groups",
    icon: <FiUsers size={17} />,
    tone: "var(--positive)",
  },
  {
    label: "Recurring",
    to: "/private/recurring",
    icon: <FiRepeat size={17} />,
    tone: "var(--primary)",
  },
  {
    label: "Budgets",
    to: "/private/budget",
    icon: <FiTarget size={17} />,
    tone: "var(--primary)",
  },
  {
    label: "Bills",
    to: "/private/bills",
    icon: <FiCalendar size={17} />,
    tone: "var(--primary)",
  },
  {
    label: "Forecast",
    to: "/private/forecast",
    icon: <FiBarChart2 size={17} />,
    tone: "var(--primary)",
  },
  {
    label: "Investments",
    to: "/private/investments",
    icon: <FiPieChart size={17} />,
    tone: "var(--primary)",
  },
  {
    label: "Purchases",
    to: "/private/purchases",
    icon: <FiShoppingBag size={17} />,
    tone: "var(--primary)",
  },
  {
    label: "Intelligence",
    to: "/private/financial-intelligence",
    icon: <FiCpu size={17} />,
    tone: "var(--warning)",
  },
  {
    label: "Reports",
    to: "/private/reports",
    icon: <FiFileText size={17} />,
    tone: "var(--warning)",
  },
  {
    label: "Settings",
    to: "/private/settings",
    icon: <FiSettings size={17} />,
    tone: "var(--text-muted)",
  },
];

// The writes the masthead does not already offer.
const CREATE_ACTIONS = [
  { label: "Budget", to: "/private/budget?action=add" },
  { label: "Bill", to: "/private/bills" },
  { label: "Purchase", to: "/private/purchases?action=add" },
];

export const WorkspaceIndex = () => (
  <Box component="section" aria-labelledby="workspace-contents-heading">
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
          Jump to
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
              minHeight: 40,
              px: 1.2,
              border: 1,
              borderColor: "divider",
              borderRadius: "999px",
              bgcolor: "background.paper",
              color: "text.secondary",
              fontSize: 11.5,
              fontWeight: 600,
              textDecoration: "none",
              whiteSpace: "nowrap",
              transition:
                "color 140ms ease, border-color 140ms ease, background-color 140ms ease",
              "&:hover, &:focus-visible": {
                color: "primary.contrastText",
                bgcolor: "primary.main",
                borderColor: "primary.main",
              },
            }}
          >
            <FiPlus size={12} aria-hidden="true" />
            {action.label}
          </Box>
        ))}
      </Stack>
    </Stack>

    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "repeat(4, minmax(0, 1fr))",
          sm: "repeat(5, minmax(0, 1fr))",
          lg: "repeat(7, minmax(0, 1fr))",
        },
        gap: { xs: 0.75, sm: 1 },
        mt: 1.25,
      }}
    >
      {FEATURES.map((item) => (
        <Box
          component={RouterLink}
          key={item.to}
          to={item.to}
          title={item.label}
          onMouseEnter={() => prefetchRoute(item.to)}
          onFocus={() => prefetchRoute(item.to)}
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            gap: 0.9,
            px: 0.5,
            py: 1.25,
            minHeight: 84,
            border: 1,
            borderColor: "divider",
            borderRadius: "12px",
            bgcolor: "background.paper",
            color: "text.primary",
            textDecoration: "none",
            transition:
              "transform 160ms ease, border-color 160ms ease, box-shadow 160ms ease",
            "& .dock-icon": {
              color: item.tone,
              bgcolor: `color-mix(in srgb, ${item.tone} 14%, transparent)`,
            },
            "&:hover, &:focus-visible": {
              transform: "translateY(-2px)",
              borderColor: item.tone,
              boxShadow: "0 8px 18px rgb(0 0 0 / 18%)",
            },
            "&:hover .dock-icon, &:focus-visible .dock-icon": {
              color: "var(--background)",
              bgcolor: item.tone,
            },
          }}
        >
          <Box
            className="dock-icon"
            aria-hidden="true"
            sx={{
              width: 40,
              height: 40,
              borderRadius: "12px",
              display: "grid",
              placeItems: "center",
              transition:
                "background-color 160ms ease, color 160ms ease",
            }}
          >
            {item.icon}
          </Box>

          <Typography
            sx={{
              fontSize: 10.5,
              fontWeight: 600,
              lineHeight: 1.2,
              textAlign: "center",
            }}
          >
            {item.label}
          </Typography>
        </Box>
      ))}
    </Box>
  </Box>
);

export default WorkspaceIndex;
