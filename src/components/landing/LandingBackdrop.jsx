import { useId } from "react";
import Box from "@mui/material/Box";

/**
 * --- PUBLIC SITE ATMOSPHERE ---
 * Hand-drawn SVG planes instead of bitmap imagery: a masked grid, a few
 * concentric arcs and two slow colour fields. Everything reads from the
 * public tokens, so it follows the light and dark themes without a second
 * asset set.
 *
 * variant: "hero"  — grid, arcs and drifting colour fields
 *          "grid"  — a quiet grid fading out to the right
 *          "arcs"  — line work only, for narrow bands
 */
export const LandingBackdrop = ({ variant = "grid", sx }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const isHero = variant === "hero";

  return (
    <Box
      aria-hidden="true"
      sx={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 0,
        ...sx,
      }}
    >
      {isHero && (
        <>
          <Box
            className="pub-decor pub-drift"
            sx={{
              position: "absolute",
              top: "-22%",
              right: "-8%",
              width: { xs: 300, md: 620 },
              height: { xs: 300, md: 620 },
              borderRadius: "50%",
              background:
                "radial-gradient(circle at 42% 38%, color-mix(in srgb, var(--pub-accent) 30%, transparent) 0%, transparent 70%)",
              opacity: 0.6,
            }}
          />
          <Box
            className="pub-decor pub-drift"
            sx={{
              position: "absolute",
              bottom: "-34%",
              left: "-12%",
              width: { xs: 260, md: 520 },
              height: { xs: 260, md: 520 },
              borderRadius: "50%",
              background:
                "radial-gradient(circle at 58% 46%, color-mix(in srgb, var(--pub-positive) 22%, transparent) 0%, transparent 72%)",
              opacity: 0.55,
              animationDelay: "-8s",
            }}
          />
        </>
      )}

      <Box
        component="svg"
        viewBox="0 0 1440 720"
        preserveAspectRatio="none"
        sx={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          color: "var(--pub-hair)",
          opacity: isHero ? 0.95 : 0.6,
        }}
      >
        <defs>
          <pattern id={`pub-grid-${uid}`} width="56" height="56" patternUnits="userSpaceOnUse">
            <path d="M56 0H0V56" fill="none" stroke="currentColor" strokeWidth="1" />
          </pattern>

          <radialGradient id={`pub-fade-${uid}`} cx={isHero ? "76%" : "50%"} cy="0%" r="92%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="58%" stopColor="#ffffff" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>

          <mask id={`pub-mask-${uid}`}>
            <rect width="1440" height="720" fill={`url(#pub-fade-${uid})`} />
          </mask>
        </defs>

        <rect
          width="1440"
          height="720"
          fill={`url(#pub-grid-${uid})`}
          mask={`url(#pub-mask-${uid})`}
        />

        {isHero && (
          <g fill="none" stroke="currentColor" strokeWidth="1" opacity="0.75">
            <circle cx="1188" cy="184" r="148" />
            <circle cx="1188" cy="184" r="232" strokeDasharray="2 9" />
            <circle cx="1188" cy="184" r="316" opacity="0.5" />
            <path d="M872 720C1020 620 1200 560 1440 552" opacity="0.6" />
            <path d="M960 720C1100 648 1256 612 1440 606" opacity="0.4" />
          </g>
        )}

        {variant === "arcs" && (
          <g fill="none" stroke="currentColor" strokeWidth="1" opacity="0.7">
            <path d="M0 360C240 300 420 120 480 0" />
            <path d="M120 360C360 320 540 160 600 0" strokeDasharray="2 8" />
            <path d="M1440 420C1200 380 1020 240 960 120" />
          </g>
        )}
      </Box>
    </Box>
  );
};
