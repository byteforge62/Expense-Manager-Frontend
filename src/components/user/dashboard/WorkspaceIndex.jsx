import { Link as RouterLink } from "react-router-dom";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import {
  FiArrowUpRight,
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
import { FeatureArt } from "./FeatureArt";

// A bento mosaic for the whole workspace: each page is a tile of a different
// size, packed like blocks rather than laid out in equal rows, with its own
// vector artwork behind a fading title at the top. The explicit spans below
// pack into a full 12-column rectangle on desktop (5 rows), 6 columns on
// tablet and 2 columns on phones.

const FEATURES = [
  {
    label: "Income",
    to: "/private/income",
    art: "income",
    tone: "#10b981",
    icon: <FiTrendingUp size={17} />,
    span: { xs: [2, 2], sm: [3, 2], md: [5, 2] },
    blurb: "Salary, refunds and every rupee that came in.",
  },
  {
    label: "Expenses",
    to: "/private/expenses",
    art: "expenses",
    tone: "#059669",
    icon: <FiTrendingDown size={17} />,
    span: { xs: [1, 2], sm: [3, 2], md: [3, 2] },
    blurb: "Every spend, sorted by category.",
  },
  {
    label: "Transactions",
    to: "/private/transactions",
    art: "transactions",
    tone: "#0d9488",
    icon: <FiList size={17} />,
    span: { xs: [1, 1], sm: [4, 1], md: [4, 1] },
  },
  {
    label: "Import statement",
    to: "/private/import",
    art: "import",
    tone: "#0891b2",
    icon: <FiUpload size={17} />,
    span: { xs: [1, 1], sm: [2, 1], md: [4, 1] },
  },
  {
    label: "Split & groups",
    to: "/private/split-groups",
    art: "split",
    tone: "#14b8a6",
    icon: <FiUsers size={17} />,
    span: { xs: [2, 1], sm: [4, 1], md: [4, 1] },
  },
  {
    label: "Recurring",
    to: "/private/recurring",
    art: "recurring",
    tone: "#6366f1",
    icon: <FiRepeat size={17} />,
    span: { xs: [1, 1], sm: [2, 1], md: [2, 1] },
  },
  {
    label: "Budgets",
    to: "/private/budget",
    art: "budgets",
    tone: "#7c3aed",
    icon: <FiTarget size={17} />,
    span: { xs: [1, 1], sm: [3, 2], md: [3, 2] },
    blurb: "Set limits and watch them fill.",
  },
  {
    label: "Bills",
    to: "/private/bills",
    art: "bills",
    tone: "#8b5cf6",
    icon: <FiCalendar size={17} />,
    span: { xs: [1, 1], sm: [3, 1], md: [3, 1] },
  },
  {
    label: "Forecast",
    to: "/private/forecast",
    art: "forecast",
    tone: "#4f46e5",
    icon: <FiBarChart2 size={17} />,
    span: { xs: [2, 2], sm: [3, 2], md: [4, 2] },
    blurb: "See where this month is heading.",
  },
  {
    label: "Investments",
    to: "/private/investments",
    art: "investments",
    tone: "#a855f7",
    icon: <FiPieChart size={17} />,
    span: { xs: [1, 1], sm: [2, 1], md: [2, 1] },
  },
  {
    label: "Purchases",
    to: "/private/purchases",
    art: "purchases",
    tone: "#6366f1",
    icon: <FiShoppingBag size={17} />,
    span: { xs: [1, 1], sm: [3, 1], md: [3, 1] },
  },
  {
    label: "Intelligence",
    to: "/private/financial-intelligence",
    art: "intelligence",
    tone: "#f59e0b",
    icon: <FiCpu size={17} />,
    span: { xs: [2, 1], sm: [4, 1], md: [4, 1] },
  },
  {
    label: "Reports",
    to: "/private/reports",
    art: "reports",
    tone: "#d97706",
    icon: <FiFileText size={17} />,
    span: { xs: [1, 1], sm: [2, 1], md: [2, 1] },
  },
  {
    label: "Settings",
    to: "/private/settings",
    art: "settings",
    tone: "#64748b",
    icon: <FiSettings size={17} />,
    span: { xs: [1, 1], sm: [2, 1], md: [2, 1] },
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
          xs: "repeat(2, minmax(0, 1fr))",
          sm: "repeat(6, minmax(0, 1fr))",
          md: "repeat(12, minmax(0, 1fr))",
        },
        gridAutoRows: { xs: "88px", sm: "92px", md: "96px" },
        gridAutoFlow: "dense",
        gap: { xs: 1, sm: 1.25, md: 1.5 },
        mt: 1.5,
      }}
    >
      {FEATURES.map((item) => {
        const big = item.span.md[0] * item.span.md[1] >= 8;
        const cardSurface = `color-mix(in srgb, ${item.tone} 10%, var(--surface-primary))`;
        const topFade = `color-mix(in srgb, ${item.tone} 13%, var(--surface-primary))`;

        return (
          <Box
            component={RouterLink}
            key={item.to}
            to={item.to}
            title={item.label}
            onMouseEnter={() => prefetchRoute(item.to)}
            onFocus={() => prefetchRoute(item.to)}
            sx={{
              position: "relative",
              isolation: "isolate",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              minWidth: 0,
              minHeight: 0,
              borderRadius: "16px",
              border: 1,
              borderColor: `color-mix(in srgb, ${item.tone} 24%, var(--divider))`,
              bgcolor: cardSurface,
              color: "text.primary",
              textDecoration: "none",
              gridColumn: {
                xs: `span ${item.span.xs[0]}`,
                sm: `span ${item.span.sm[0]}`,
                md: `span ${item.span.md[0]}`,
              },
              gridRow: {
                xs: `span ${item.span.xs[1]}`,
                sm: `span ${item.span.sm[1]}`,
                md: `span ${item.span.md[1]}`,
              },
              transition:
                "transform 200ms ease, border-color 200ms ease, box-shadow 200ms ease",
              "&:hover, &:focus-visible": {
                transform: "translateY(-3px)",
                borderColor: item.tone,
                boxShadow: `0 14px 28px color-mix(in srgb, ${item.tone} 22%, transparent)`,
              },
              "&:hover .ws-art, &:focus-visible .ws-art": {
                transform: "translate(4px, 5px) scale(1.06)",
                opacity: 0.95,
              },
              "&:hover .ws-arrow, &:focus-visible .ws-arrow": {
                opacity: 1,
                transform: "translateX(0)",
              },
            }}
          >
            {/* Soft glow from the bottom-right corner */}
            <Box
              aria-hidden="true"
              sx={{
                position: "absolute",
                inset: 0,
                zIndex: 0,
                pointerEvents: "none",
                background: `radial-gradient(120% 95% at 100% 100%, color-mix(in srgb, ${item.tone} 36%, transparent) 0%, transparent 64%)`,
              }}
            />

            {/* Feature artwork in the background */}
            <Box
              className="ws-art"
              aria-hidden="true"
              sx={{
                position: "absolute",
                right: { xs: "-10%", md: "-6%" },
                bottom: { xs: "-14%", md: "-12%" },
                width: { xs: "92%", md: big ? "66%" : "78%" },
                aspectRatio: "4 / 3",
                zIndex: 1,
                color: item.tone,
                opacity: 0.78,
                pointerEvents: "none",
                transition: "transform 260ms ease, opacity 260ms ease",
                maskImage: "linear-gradient(to top, black 42%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to top, black 42%, transparent 100%)",
              }}
            >
              <FeatureArt variant={item.art} />
            </Box>

            {/* Scrim that fades the upper text area into the artwork */}
            <Box
              aria-hidden="true"
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: "68%",
                zIndex: 2,
                pointerEvents: "none",
                background: `linear-gradient(to bottom, ${topFade} 0%, ${topFade} 22%, transparent 100%)`,
              }}
            />

            {/* Title at the top, with the icon in its tinted chip */}
            <Box
              sx={{
                position: "relative",
                zIndex: 3,
                p: {
                  xs: item.span.xs[0] > 1 ? 1.4 : 1.1,
                  sm: 1.4,
                  md: big ? 1.9 : 1.5,
                },
                display: "flex",
                flexDirection: "column",
                gap: 0.75,
              }}
            >
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                spacing={1}
              >
                <Stack direction="row" alignItems="center" spacing={0.85} sx={{ minWidth: 0 }}>
                  <Box
                    component="span"
                    aria-hidden="true"
                    sx={{
                      flexShrink: 0,
                      width: big ? 32 : 26,
                      height: big ? 32 : 26,
                      borderRadius: "9px",
                      display: "grid",
                      placeItems: "center",
                      color: item.tone,
                      bgcolor: `color-mix(in srgb, ${item.tone} 16%, transparent)`,
                      border: 1,
                      borderColor: `color-mix(in srgb, ${item.tone} 26%, transparent)`,
                    }}
                  >
                    {item.icon}
                  </Box>
                  <Typography
                    component="span"
                    sx={{
                      fontSize: {
                        xs: item.span.xs[0] > 1 ? 14 : 12,
                        md: big ? 19 : 13.5,
                      },
                      fontWeight: 700,
                      letterSpacing: "-0.015em",
                      lineHeight: 1.15,
                      color: "text.primary",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      maskImage:
                        "linear-gradient(to bottom, black 72%, transparent 100%)",
                      WebkitMaskImage:
                        "linear-gradient(to bottom, black 72%, transparent 100%)",
                    }}
                  >
                    {item.label}
                  </Typography>
                </Stack>

                <Box
                  className="ws-arrow"
                  aria-hidden="true"
                  sx={{
                    flexShrink: 0,
                    display: "grid",
                    placeItems: "center",
                    color: item.tone,
                    opacity: 0,
                    transform: "translateX(-4px)",
                    transition: "opacity 200ms ease, transform 200ms ease",
                  }}
                >
                  <FiArrowUpRight size={big ? 19 : 15} />
                </Box>
              </Stack>

              {big && item.blurb && (
                <Typography
                  sx={{
                    display: { xs: "none", sm: "block" },
                    fontSize: 11.5,
                    lineHeight: 1.35,
                    color: "text.secondary",
                    maxWidth: 230,
                  }}
                >
                  {item.blurb}
                </Typography>
              )}
            </Box>
          </Box>
        );
      })}
    </Box>
  </Box>
);

export default WorkspaceIndex;
