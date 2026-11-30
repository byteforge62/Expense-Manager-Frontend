import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import {
  FiActivity,
  FiCalendar,
  FiCpu,
  FiCreditCard,
  FiFileText,
  FiShield,
  FiShoppingBag,
  FiTarget,
  FiTrendingUp,
} from "react-icons/fi";

import { SectionHeader } from "./SectionHeader";
import { Reveal } from "./Reveal";
import { LandingBackdrop } from "./LandingBackdrop";

const MODULES = [
  {
    icon: FiCreditCard,
    title: "Expenses",
    text: "Every purchase logged against a category, a date and an amount, with filters and monthly totals read from the same records.",
    tags: ["Categories", "Filter by date", "Monthly totals"],
  },
  {
    icon: FiTrendingUp,
    title: "Income",
    text: "Salary and side income by source, one-off or repeating, feeding the ledger the rest of the app reads.",
    tags: ["Sources", "Recurring"],
  },
  {
    icon: FiTarget,
    title: "Budgets",
    text: "A monthly limit per category, with what is used, what remains and what has gone over — visible before the month closes.",
    tags: ["Per-category limits", "Overspend"],
  },
  {
    icon: FiCalendar,
    title: "Bills & recurring",
    text: "Scheduled amounts and repeating transactions with their next occurrence, so fixed costs stop being a surprise.",
    tags: ["Next due", "Frequency"],
  },
  {
    icon: FiShoppingBag,
    title: "Purchases",
    text: "Planned and completed purchases with a store catalogue, CSV import and a budget check before you commit.",
    tags: ["CSV import", "Store links", "Budget check"],
  },
  {
    icon: FiActivity,
    title: "Investments",
    text: "Holdings with NSE/BSE quotes and mutual fund NAVs, a dated trade ledger, average cost and realised gains.",
    tags: ["Market data", "Trade ledger"],
  },
  {
    icon: FiCpu,
    title: "Intelligence",
    text: "Spending insights, a month-end projection and a budget planner built only from the entries you have recorded.",
    tags: ["Insights", "Forecast"],
  },
  {
    icon: FiFileText,
    title: "Reports",
    text: "A PDF generated from your own records: totals, categories and transactions, ready to download or keep.",
    tags: ["PDF", "Monthly"],
  },
  {
    icon: FiShield,
    title: "Administration",
    text: "User management, categories, access control and a system log — the same data, with administrative oversight.",
    tags: ["Roles", "Audit log"],
  },
];

/**
 * --- MODULES ---
 * The plain answer to "what is in it": nine surfaces, each with the detail a
 * visitor needs before signing up. Cards lift on hover and reveal in sequence.
 */
export const Modules = () => (
  <Box
    component="section"
    id="modules"
    aria-labelledby="modules-title"
    sx={{
      position: "relative",
      overflow: "hidden",
      bgcolor: "var(--pub-bg)",
      px: "var(--pub-gutter)",
      py: { xs: 7, md: 10 },
      borderTop: "1px solid var(--pub-hair)",
    }}
  >
    <LandingBackdrop variant="grid" sx={{ opacity: 0.55, top: "-20%" }} />

    <Box sx={{ position: "relative", maxWidth: "var(--pub-max)", mx: "auto" }}>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1fr) minmax(0, 0.85fr)" },
          columnGap: 6,
          rowGap: 2,
          alignItems: "end",
        }}
      >
        <SectionHeader
          eyebrow="What is inside"
          title={
            <Box component="span" id="modules-title">
              Nine modules. One account. One book of record.
            </Box>
          }
        />
        <Reveal delay={0.08}>
          <Typography
            sx={{
              fontSize: 14.5,
              lineHeight: 1.8,
              color: "var(--pub-muted)",
              justifySelf: "start",
              maxWidth: 460,
            }}
          >
            FinTrack is not a single chart with a login. It is an expense manager
            with income, budgets, bills, purchases, an investment portfolio and
            reports — all reading the same underlying ledger, so a figure in one
            place always matches the other.
          </Typography>
        </Reveal>
      </Box>

      <Box
        sx={{
          mt: { xs: 4.5, md: 6 },
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, minmax(0, 1fr))",
            lg: "repeat(3, minmax(0, 1fr))",
          },
          gap: { xs: 1.5, md: 2 },
        }}
      >
        {MODULES.map((module, index) => {
          const Icon = module.icon;

          return (
            <Reveal key={module.title} delay={Math.min(index * 0.05, 0.3)} y={16}>
              <Box
                sx={{
                  position: "relative",
                  height: "100%",
                  p: { xs: 2.4, md: 3 },
                  borderRadius: "14px",
                  border: "1px solid var(--pub-hair)",
                  bgcolor: "var(--pub-surface)",
                  overflow: "hidden",
                  transition:
                    "transform 260ms cubic-bezier(.22,1,.36,1), border-color 260ms ease, box-shadow 260ms ease",
                  "&:hover": {
                    transform: "translateY(-3px)",
                    borderColor: "color-mix(in srgb, var(--pub-accent) 42%, var(--pub-hair))",
                    boxShadow: "0 24px 44px -34px rgba(15, 23, 42, 0.55)",
                  },
                  "&:hover .module-glow": { opacity: 1 },
                  "&:hover .module-icon": {
                    bgcolor: "var(--pub-accent)",
                    color: "#ffffff",
                    borderColor: "var(--pub-accent)",
                  },
                }}
              >
                <Box
                  className="module-glow"
                  aria-hidden="true"
                  sx={{
                    position: "absolute",
                    top: -70,
                    right: -70,
                    width: 180,
                    height: 180,
                    borderRadius: "50%",
                    background:
                      "radial-gradient(circle, color-mix(in srgb, var(--pub-accent) 20%, transparent) 0%, transparent 70%)",
                    opacity: 0,
                    transition: "opacity 300ms ease",
                  }}
                />

                <Stack direction="row" alignItems="center" spacing={1.4}>
                  <Box
                    className="module-icon"
                    sx={{
                      width: 36,
                      height: 36,
                      flexShrink: 0,
                      borderRadius: "10px",
                      display: "grid",
                      placeItems: "center",
                      color: "var(--pub-accent)",
                      bgcolor: "var(--pub-lavender)",
                      border: "1px solid transparent",
                      transition:
                        "background-color 240ms ease, color 240ms ease, border-color 240ms ease",
                    }}
                  >
                    <Icon size={17} />
                  </Box>

                  <Typography
                    sx={{
                      fontFamily: "var(--font-display)",
                      fontSize: "1.02rem",
                      fontWeight: 600,
                      letterSpacing: "-0.02em",
                      color: "var(--pub-fg)",
                    }}
                  >
                    {module.title}
                  </Typography>
                </Stack>

                <Typography
                  sx={{
                    mt: 1.6,
                    fontSize: 12.8,
                    lineHeight: 1.72,
                    color: "var(--pub-muted)",
                  }}
                >
                  {module.text}
                </Typography>

                <Stack
                  direction="row"
                  flexWrap="wrap"
                  useFlexGap
                  spacing={0.75}
                  sx={{ mt: 2 }}
                >
                  {module.tags.map((tag) => (
                    <Typography
                      key={tag}
                      component="span"
                      sx={{
                        px: 1,
                        py: 0.35,
                        borderRadius: "999px",
                        fontSize: 10.5,
                        fontWeight: 600,
                        letterSpacing: "0.01em",
                        color: "var(--pub-quiet)",
                        bgcolor: "var(--pub-surface-alt)",
                        border: "1px solid var(--pub-hair)",
                      }}
                    >
                      {tag}
                    </Typography>
                  ))}
                </Stack>
              </Box>
            </Reveal>
          );
        })}
      </Box>
    </Box>
  </Box>
);
