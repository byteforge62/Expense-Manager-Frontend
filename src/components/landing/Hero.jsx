import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import { Link as RouterLink } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { FiArrowDown, FiArrowRight, FiCheck } from "react-icons/fi";

import fintrackMark from "../../assets/brand/fintrack-mark.svg";
import { LandingBackdrop } from "./LandingBackdrop";

const BUDGETS = [
  { name: "Groceries", used: "₹5,000", limit: "₹8,000", pct: 62 },
  { name: "Transport", used: "₹2,050", limit: "₹5,000", pct: 41 },
];

const RECENT = [
  { name: "Salary", meta: "Income · 01 Oct", amount: "+₹68,000", positive: true },
  { name: "Rent", meta: "Housing · 02 Oct", amount: "−₹18,000", positive: false },
  { name: "Groceries", meta: "Food · 05 Oct", amount: "−₹3,240", positive: false },
];

const CHIPS = ["Expenses", "Budgets", "Bills", "Investments", "Reports"];

const FACTS = [
  { value: "9", label: "Modules in one account" },
  { value: "₹", label: "Rupee-first throughout" },
  { value: "PDF", label: "Monthly statements" },
  { value: "0", label: "Bank links required" },
];

const labelSx = { fontSize: 11.5, color: "var(--pub-quiet)" };
const EASE = [0.22, 1, 0.36, 1];

const scrollTo = (event, id) => {
  event.preventDefault();
  const target = document.getElementById(id);
  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", `#${id}`);
  }
};

/* A small piece of the real workspace, rebuilt with the same tokens so it
   stays legible in both themes. Labelled as an example, never as a claim. */
const HeroPreview = () => {
  const reduceMotion = useReducedMotion();

  return (
    <Box sx={{ position: "relative" }}>
      <Box
        component={motion.div}
        initial={reduceMotion ? false : { opacity: 0, y: 26 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: EASE, delay: 0.15 }}
        sx={{
          position: "relative",
          borderRadius: "14px",
          border: "1px solid var(--pub-hair)",
          bgcolor: "var(--pub-surface)",
          overflow: "hidden",
          boxShadow: "0 34px 66px -46px rgba(15, 23, 42, 0.55)",
        }}
      >
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ px: 2.5, py: 1.6, borderBottom: "1px solid var(--pub-hair)" }}
        >
          <Stack direction="row" spacing={1} alignItems="center">
            <Box
              component="img"
              src={fintrackMark}
              alt=""
              sx={{ width: 18, height: 18, display: "block" }}
            />
            <Typography
              sx={{
                fontFamily: "var(--font-display)",
                fontSize: "0.82rem",
                fontWeight: 700,
                letterSpacing: "-0.025em",
                color: "var(--pub-fg)",
              }}
            >
              FinTrack
            </Typography>
          </Stack>
          <Typography sx={labelSx}>October · example</Typography>
        </Stack>

        <Box sx={{ px: 2.5, pt: 2.1, pb: 2 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-end">
            <Box>
              <Typography sx={{ fontSize: 12, color: "var(--pub-muted)" }}>
                Net cash flow
              </Typography>
              <Typography
                sx={{
                  mt: 0.5,
                  fontFamily: "var(--font-display)",
                  fontSize: { xs: "1.9rem", sm: "2.2rem" },
                  fontWeight: 700,
                  letterSpacing: "-0.05em",
                  lineHeight: 1.05,
                  color: "var(--pub-fg)",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                ₹42,180
              </Typography>
            </Box>

            <Box sx={{ width: { xs: 92, sm: 112 }, height: 40, mb: 0.5 }}>
              <Box
                component={motion.svg}
                viewBox="0 0 112 40"
                preserveAspectRatio="none"
                sx={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}
              >
                <motion.path
                  d="M0 32 L14 27 L28 30 L42 20 L56 24 L70 14 L84 18 L98 6 L112 10"
                  fill="none"
                  stroke="var(--pub-accent)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={reduceMotion ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.3, ease: "easeOut", delay: 0.5 }}
                />
              </Box>
            </Box>
          </Stack>

          <Typography sx={{ mt: 0.6, fontSize: 11.5, color: "var(--pub-quiet)" }}>
            ₹68,000 in · ₹25,820 out
          </Typography>
        </Box>

        <Box
          sx={{
            px: 2.5,
            py: 2,
            borderTop: "1px solid var(--pub-hair)",
            bgcolor: "var(--pub-surface-alt)",
          }}
        >
          <Stack direction="row" justifyContent="space-between" sx={{ mb: 1.3 }}>
            <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "var(--pub-fg)" }}>
              Budgets
            </Typography>
            <Typography sx={labelSx}>2 active</Typography>
          </Stack>

          {BUDGETS.map((budget, index) => (
            <Box key={budget.name} sx={{ mt: 1.2 }}>
              <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.6 }}>
                <Typography sx={{ fontSize: 12, color: "var(--pub-fg)" }}>
                  {budget.name}
                </Typography>
                <Typography
                  sx={{
                    fontSize: 11.5,
                    color: "var(--pub-muted)",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {budget.used} of {budget.limit}
                </Typography>
              </Stack>
              <Box
                sx={{
                  height: 5,
                  borderRadius: 999,
                  bgcolor: "var(--pub-lavender)",
                  overflow: "hidden",
                }}
              >
                <Box
                  component={motion.div}
                  initial={reduceMotion ? false : { width: 0 }}
                  animate={{ width: `${budget.pct}%` }}
                  transition={{ duration: 0.9, ease: EASE, delay: 0.5 + index * 0.12 }}
                  sx={{ height: "100%", borderRadius: "inherit", bgcolor: "var(--pub-accent)" }}
                />
              </Box>
            </Box>
          ))}
        </Box>

        <Box sx={{ px: 2.5, py: 1.2 }}>
          {RECENT.map((row, index) => (
            <Box
              key={row.name}
              component={motion.div}
              initial={reduceMotion ? false : { opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, ease: EASE, delay: 0.65 + index * 0.09 }}
            >
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ py: 0.95 }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    sx={{ fontSize: 12.5, fontWeight: 600, color: "var(--pub-fg)" }}
                  >
                    {row.name}
                  </Typography>
                  <Typography sx={{ fontSize: 10.5, color: "var(--pub-quiet)" }}>
                    {row.meta}
                  </Typography>
                </Box>
                <Typography
                  sx={{
                    fontSize: 12.5,
                    fontWeight: 600,
                    fontVariantNumeric: "tabular-nums",
                    color: row.positive ? "var(--pub-positive)" : "var(--pub-negative)",
                  }}
                >
                  {row.amount}
                </Typography>
              </Stack>
            </Box>
          ))}
        </Box>
      </Box>

      {/* A small live-state cue: the same language the real app uses. */}
      <Box
        className="pub-float"
        sx={{
          display: { xs: "none", sm: "block" },
          position: "absolute",
          left: -26,
          bottom: 42,
          px: 1.5,
          py: 1,
          borderRadius: "10px",
          border: "1px solid var(--pub-hair)",
          bgcolor: "var(--pub-surface)",
          boxShadow: "0 18px 36px -26px rgba(15, 23, 42, 0.5)",
        }}
      >
        <Stack direction="row" spacing={0.8} alignItems="center">
          <Box
            className="pub-dot"
            sx={{ width: 7, height: 7, borderRadius: "50%", bgcolor: "var(--pub-positive)" }}
          />
          <Typography sx={{ fontSize: 11, fontWeight: 600, color: "var(--pub-fg)" }}>
            Rent recorded
          </Typography>
        </Stack>
        <Typography sx={{ mt: 0.3, fontSize: 10, color: "var(--pub-quiet)" }}>
          Budget recalculated
        </Typography>
      </Box>
    </Box>
  );
};

export const Hero = () => {
  const reduceMotion = useReducedMotion();

  const rise = (delay) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, ease: EASE, delay },
  });

  return (
    <Box
      component="section"
      id="overview"
      sx={{
        position: "relative",
        overflow: "hidden",
        bgcolor: "var(--pub-bg)",
        px: "var(--pub-gutter)",
        pt: { xs: 4.5, md: 7 },
        pb: { xs: 5, md: 7.5 },
        borderBottom: "1px solid var(--pub-hair)",
      }}
    >
      <LandingBackdrop variant="hero" />

      <Box sx={{ position: "relative", maxWidth: "var(--pub-max)", mx: "auto" }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", lg: "1.04fr 0.96fr" },
            alignItems: "center",
            columnGap: { lg: 7 },
            rowGap: { xs: 5, lg: 0 },
          }}
        >
          <Box sx={{ maxWidth: 620 }}>
            <Box component={motion.div} {...rise(0)}>
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                sx={{
                  display: "inline-flex",
                  px: 1.4,
                  py: 0.6,
                  borderRadius: "999px",
                  border: "1px solid var(--pub-hero-chip-border)",
                  background: "var(--pub-hero-chip)",
                }}
              >
                <Box
                  className="pub-dot"
                  sx={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    bgcolor: "var(--pub-accent)",
                  }}
                />
                <Typography
                  sx={{
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: "0.02em",
                    color: "var(--pub-hero-chip-fg)",
                  }}
                >
                  Expenses · Income · Budgets · Investments
                </Typography>
              </Stack>
            </Box>

            <Typography
              component={motion.h1}
              {...rise(0.06)}
              sx={{
                mt: 2.5,
                fontFamily: "var(--font-display)",
                fontSize: { xs: "2.25rem", sm: "2.9rem", md: "3.2rem", lg: "3.4rem" },
                fontWeight: 700,
                lineHeight: 1.03,
                letterSpacing: "-0.05em",
                color: "var(--pub-hero-title)",
                textWrap: "balance",
              }}
            >
              Every rupee has a reason.{" "}
              <Box component="span" sx={{ color: "var(--pub-accent)" }}>
                FinTrack keeps the record.
              </Box>
            </Typography>

            <Typography
              component={motion.p}
              {...rise(0.12)}
              sx={{
                mt: 2.4,
                maxWidth: "52ch",
                fontSize: { xs: "0.98rem", md: "1.05rem" },
                lineHeight: 1.72,
                color: "var(--pub-hero-muted)",
              }}
            >
              A full personal finance workspace: log expenses and income, set
              monthly budgets, follow bills and recurring costs, track an
              investment portfolio with live Indian market quotes, and turn the
              whole month into a PDF. No bank connection, no hidden maths.
            </Typography>

            <Stack
              component={motion.div}
              {...rise(0.18)}
              direction="row"
              flexWrap="wrap"
              useFlexGap
              spacing={0.75}
              sx={{ mt: 2.5 }}
            >
              {CHIPS.map((chip) => (
                <Box
                  key={chip}
                  component="a"
                  href="#modules"
                  onClick={(event) => scrollTo(event, "modules")}
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 0.6,
                    px: 1.2,
                    py: 0.55,
                    borderRadius: "999px",
                    fontSize: 11.5,
                    fontWeight: 600,
                    color: "var(--pub-muted)",
                    bgcolor: "color-mix(in srgb, var(--pub-surface-alt) 70%, transparent)",
                    border: "1px solid var(--pub-hair)",
                    textDecoration: "none",
                    transition: "color 180ms ease, border-color 180ms ease, transform 180ms ease",
                    "&:hover": {
                      color: "var(--pub-accent)",
                      borderColor: "color-mix(in srgb, var(--pub-accent) 42%, var(--pub-hair))",
                      transform: "translateY(-1px)",
                    },
                  }}
                >
                  <FiCheck size={11} />
                  {chip}
                </Box>
              ))}
            </Stack>

            <Stack
              component={motion.div}
              {...rise(0.24)}
              direction={{ xs: "column", sm: "row" }}
              spacing={{ xs: 1, sm: 1.5 }}
              alignItems={{ xs: "stretch", sm: "center" }}
              sx={{ mt: 3.5 }}
            >
              <Button
                component={RouterLink}
                to="/signup"
                variant="contained"
                size="large"
                endIcon={<FiArrowRight size={16} />}
                sx={{
                  minHeight: 50,
                  px: 3,
                  fontSize: "0.95rem",
                  bgcolor: "var(--pub-accent)",
                  color: "#ffffff",
                  boxShadow: "none",
                  "&:hover": { bgcolor: "var(--pub-accent-deep)", boxShadow: "none" },
                }}
              >
                Create a free account
              </Button>

              <Button
                component="a"
                href="#tour"
                onClick={(event) => scrollTo(event, "tour")}
                size="large"
                endIcon={<FiArrowDown size={15} />}
                sx={{
                  minHeight: 50,
                  px: 2.5,
                  fontSize: "0.95rem",
                  fontWeight: 600,
                  color: "var(--pub-fg)",
                  border: "1px solid var(--pub-hair)",
                  bgcolor: "transparent",
                  "&:hover": {
                    bgcolor: "var(--pub-surface-alt)",
                    borderColor: "var(--pub-quiet)",
                  },
                }}
              >
                Take the tour
              </Button>
            </Stack>

            <Typography
              component={motion.p}
              {...rise(0.3)}
              sx={{ mt: 2, fontSize: 12.5, color: "var(--pub-quiet)" }}
            >
              Free to use · No card details · Works on the month you are already in
            </Typography>
          </Box>

          <Box sx={{ width: "100%", maxWidth: { xs: 460, lg: 480 }, mx: "auto" }}>
            <HeroPreview />
            <Typography sx={{ mt: 1.5, fontSize: 11.5, color: "var(--pub-quiet)" }}>
              A FinTrack ledger, shown with example data.
            </Typography>
          </Box>
        </Box>

        {/* Project facts, not marketing numbers. */}
        <Box
          component={motion.div}
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.4 }}
          sx={{
            mt: { xs: 5, md: 6.5 },
            pt: 2.5,
            borderTop: "1px solid var(--pub-hair)",
            display: "grid",
            gridTemplateColumns: { xs: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
            gap: { xs: 2.5, md: 3 },
          }}
        >
          {FACTS.map((fact) => (
            <Box key={fact.label}>
              <Typography
                sx={{
                  fontFamily: "var(--font-display)",
                  fontSize: { xs: "1.5rem", md: "1.7rem" },
                  fontWeight: 700,
                  letterSpacing: "-0.04em",
                  color: "var(--pub-fg)",
                  lineHeight: 1,
                }}
              >
                {fact.value}
              </Typography>
              <Typography
                sx={{ mt: 0.8, fontSize: 11.5, lineHeight: 1.5, color: "var(--pub-quiet)" }}
              >
                {fact.label}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
};
