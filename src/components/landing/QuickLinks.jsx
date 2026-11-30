import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import { motion } from "framer-motion";

const LINKS = [
  { id: "overview", label: "Overview" },
  { id: "capabilities", label: "Capabilities" },
  { id: "modules", label: "Modules" },
  { id: "tour", label: "Product tour" },
  { id: "how", label: "How it works" },
  { id: "stack", label: "Under the hood" },
  { id: "questions", label: "FAQ" },
];

const scrollToSection = (id) => {
  const target = document.getElementById(id);
  if (!target) return;

  target.scrollIntoView({ behavior: "smooth", block: "start" });
  window.history.replaceState(null, "", `#${id}`);
};

/**
 * --- QUICK LINKS ---
 * A sticky index to the page. It keeps the current section in view with an
 * IntersectionObserver and slides a single violet marker between items, so
 * moving through the document is one continuous state, not a highlight jump.
 */
export const QuickLinks = () => {
  const [active, setActive] = useState("overview");

  useEffect(() => {
    const targets = LINKS.map((link) => document.getElementById(link.id)).filter(Boolean);
    if (!targets.length || typeof IntersectionObserver === "undefined") return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-42% 0px -48% 0px", threshold: [0, 0.15, 0.4, 0.75, 1] },
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  return (
    <Box
      sx={{
        position: "sticky",
        top: { xs: 66, md: 78 },
        zIndex: (theme) => theme.zIndex.appBar - 1,
        bgcolor: "color-mix(in srgb, var(--pub-bg) 88%, transparent)",
        backdropFilter: "saturate(150%) blur(12px)",
        borderBottom: "1px solid var(--pub-hair)",
      }}
    >
      <Box
        sx={{
          maxWidth: "var(--pub-max)",
          mx: "auto",
          px: "var(--pub-gutter)",
          py: 1.25,
          overflowX: "auto",
          scrollbarWidth: "none",
          "&::-webkit-scrollbar": { display: "none" },
        }}
      >
        <Stack component="nav" aria-label="Page sections" direction="row" spacing={0.5}>
          {LINKS.map((link) => {
            const isActive = active === link.id;

            return (
              <Box
                key={link.id}
                component="a"
                href={`#${link.id}`}
                aria-current={isActive ? "true" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  scrollToSection(link.id);
                }}
                sx={{
                  position: "relative",
                  flexShrink: 0,
                  px: 1.6,
                  py: 0.85,
                  borderRadius: "999px",
                  fontSize: 12.5,
                  fontWeight: 600,
                  textDecoration: "none",
                  color: isActive ? "#ffffff" : "var(--pub-muted)",
                  transition: "color 220ms ease",
                  whiteSpace: "nowrap",
                  "&:hover": { color: isActive ? "#ffffff" : "var(--pub-fg)" },
                  "&:focus-visible": { outlineOffset: 2 },
                }}
              >
                {isActive && (
                  <Box
                    component={motion.span}
                    layoutId="pub-quicklink-marker"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    sx={{
                      position: "absolute",
                      inset: 0,
                      borderRadius: "999px",
                      bgcolor: "var(--pub-accent)",
                      zIndex: 0,
                    }}
                  />
                )}
                <Box component="span" sx={{ position: "relative", zIndex: 1 }}>
                  {link.label}
                </Box>
              </Box>
            );
          })}
        </Stack>
      </Box>
    </Box>
  );
};
