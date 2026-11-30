import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import {
  FiCode,
  FiDatabase,
  FiDownloadCloud,
  FiLock,
  FiMinus,
} from "react-icons/fi";

import { SectionHeader } from "./SectionHeader";
import { Reveal } from "./Reveal";
import { LandingBackdrop } from "./LandingBackdrop";

const PILLARS = [
  {
    icon: FiCode,
    title: "Frontend",
    text: "React 18 with Vite, Material UI and Recharts. Screens are lazy-loaded so the ledger opens before the reports do.",
  },
  {
    icon: FiDatabase,
    title: "Backend",
    text: "Node and Express over MongoDB, with JSON Web Token sessions and per-user queries on every record.",
  },
  {
    icon: FiLock,
    title: "Accounts",
    text: "Email and password, a private route guard, and data scoped to the account that wrote it.",
  },
  {
    icon: FiDownloadCloud,
    title: "Market data",
    text: "NSE/BSE quotes and mutual fund NAVs come from keyless public sources, cached and rate-limited per user.",
  },
];

const LIMITS = [
  "No bank connection — every entry is one you recorded.",
  "No brokerage execution — investments are a paper portfolio.",
  "No paid market feed — quotes are cached public data, not a trading terminal.",
];

/**
 * --- UNDER THE HOOD ---
 * The information a developer or a cautious visitor actually wants: what it is
 * built from, and the three things it deliberately does not do.
 */
export const StackSection = () => (
  <Box
    component="section"
    id="stack"
    sx={{
      position: "relative",
      overflow: "hidden",
      bgcolor: "var(--pub-bg)",
      px: "var(--pub-gutter)",
      py: { xs: 7, md: 10 },
      borderTop: "1px solid var(--pub-hair)",
    }}
  >
    <LandingBackdrop variant="arcs" sx={{ opacity: 0.7 }} />

    <Box
      sx={{
        position: "relative",
        maxWidth: "var(--pub-max)",
        mx: "auto",
        display: "grid",
        gridTemplateColumns: { xs: "1fr", lg: "0.9fr 1.1fr" },
        columnGap: { lg: 8 },
        rowGap: 5,
        alignItems: "start",
      }}
    >
      <Box sx={{ position: { lg: "sticky" }, top: { lg: 150 } }}>
        <SectionHeader
          eyebrow="Under the hood"
          title="Plain technology. Nothing hidden behind it."
          body="FinTrack is a full-stack application, not a landing page with a demo. These are the pieces it is made of, and the boundaries it keeps."
        />

        <Box
          sx={{
            mt: 3,
            p: 2.5,
            borderRadius: "14px",
            border: "1px solid var(--pub-hair)",
            bgcolor: "var(--pub-surface)",
          }}
        >
          <Typography
            sx={{
              fontSize: 11.5,
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: "var(--pub-quiet)",
            }}
          >
            What it does not do
          </Typography>

          <Stack spacing={1.1} sx={{ mt: 1.6 }}>
            {LIMITS.map((limit) => (
              <Stack key={limit} direction="row" spacing={1} alignItems="flex-start">
                <Box sx={{ display: "flex", pt: 0.35, color: "var(--pub-negative)" }}>
                  <FiMinus size={13} />
                </Box>
                <Typography sx={{ fontSize: 12.5, lineHeight: 1.65, color: "var(--pub-muted)" }}>
                  {limit}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Box>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
          gap: { xs: 1.5, md: 2 },
        }}
      >
        {PILLARS.map((pillar, index) => {
          const Icon = pillar.icon;

          return (
            <Reveal key={pillar.title} delay={index * 0.06} y={18}>
              <Box
                sx={{
                  height: "100%",
                  p: { xs: 2.4, md: 3 },
                  borderRadius: "14px",
                  border: "1px solid var(--pub-hair)",
                  bgcolor: "var(--pub-surface)",
                  transition: "border-color 240ms ease, transform 260ms cubic-bezier(.22,1,.36,1)",
                  "&:hover": {
                    transform: "translateY(-2px)",
                    borderColor: "color-mix(in srgb, var(--pub-accent) 38%, var(--pub-hair))",
                  },
                }}
              >
                <Stack direction="row" spacing={1.2} alignItems="center">
                  <Box sx={{ display: "flex", color: "var(--pub-accent)" }}>
                    <Icon size={18} />
                  </Box>
                  <Typography
                    sx={{
                      fontFamily: "var(--font-display)",
                      fontSize: "1rem",
                      fontWeight: 600,
                      letterSpacing: "-0.02em",
                      color: "var(--pub-fg)",
                    }}
                  >
                    {pillar.title}
                  </Typography>
                </Stack>

                <Typography
                  sx={{ mt: 1.4, fontSize: 12.8, lineHeight: 1.75, color: "var(--pub-muted)" }}
                >
                  {pillar.text}
                </Typography>
              </Box>
            </Reveal>
          );
        })}
      </Box>
    </Box>
  </Box>
);
