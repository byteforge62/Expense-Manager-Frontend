import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

import { Reveal } from "./Reveal";

/** One heading pattern for every landing section: eyebrow, title, standfirst. */
export const SectionHeader = ({
  eyebrow,
  title,
  body,
  align = "left",
  titleMax = 620,
  bodyMax = 620,
  children,
}) => (
  <Reveal>
    <Box
      sx={{
        textAlign: align,
        maxWidth: titleMax,
        mx: align === "center" ? "auto" : 0,
      }}
    >
      {eyebrow && (
        <Typography
          sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: 1,
            fontSize: 12,
            fontWeight: 600,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            color: "var(--pub-accent)",
          }}
        >
          <Box
            component="span"
            sx={{
              width: 18,
              height: 1,
              bgcolor: "currentColor",
              display: "inline-block",
            }}
          />
          {eyebrow}
        </Typography>
      )}

      <Typography
        component="h2"
        sx={{
          mt: eyebrow ? 2 : 0,
          fontFamily: "var(--font-display)",
          fontSize: { xs: "1.9rem", sm: "2.35rem", md: "2.85rem" },
          fontWeight: 700,
          lineHeight: 1.08,
          letterSpacing: "-0.045em",
          color: "var(--pub-fg)",
          textWrap: "balance",
        }}
      >
        {title}
      </Typography>

      {body && (
        <Typography
          sx={{
            mt: 2,
            maxWidth: bodyMax,
            mx: align === "center" ? "auto" : 0,
            fontSize: { xs: "0.95rem", md: "1rem" },
            lineHeight: 1.75,
            color: "var(--pub-muted)",
          }}
        >
          {body}
        </Typography>
      )}

      {children}
    </Box>
  </Reveal>
);
