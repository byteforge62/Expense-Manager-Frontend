import { Link as RouterLink } from "react-router-dom";
import { FiCpu } from "react-icons/fi";
import Box from "@mui/material/Box";

import { prefetchRoute } from "../../../routes/prefetch";

// A single rounded AI button that stays fixed on the dashboard while the user
// scrolls, and opens the full AI assistant page.
export const FloatingAssistantButton = () => (
  <Box
    component={RouterLink}
    to="/private/assistant"
    aria-label="Open AI assistant"
    title="AI assistant"
    onMouseEnter={() => prefetchRoute("/private/assistant")}
    onFocus={() => prefetchRoute("/private/assistant")}
    sx={{
      position: "fixed",
      right: { xs: 16, md: 28 },
      bottom: { xs: 16, md: 28 },
      zIndex: 60,
      width: 56,
      height: 56,
      borderRadius: "50%",
      display: "grid",
      placeItems: "center",
      color: "#fff",
      textDecoration: "none",
      background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 55%, #f59e0b 130%)",
      boxShadow:
        "0 14px 30px color-mix(in srgb, #6366f1 40%, transparent), inset 0 0 0 1px rgb(255 255 255 / 22%)",
      transition: "transform 180ms ease, box-shadow 180ms ease",
      "&::after": {
        content: '""',
        position: "absolute",
        inset: -6,
        borderRadius: "50%",
        border: "1px solid color-mix(in srgb, #8b5cf6 45%, transparent)",
        opacity: 0.7,
        pointerEvents: "none",
      },
      "&:hover, &:focus-visible": {
        transform: "translateY(-3px) scale(1.05)",
        boxShadow:
          "0 18px 36px color-mix(in srgb, #6366f1 52%, transparent), inset 0 0 0 1px rgb(255 255 255 / 30%)",
      },
      "&:focus-visible": {
        outline: "2px solid #6366f1",
        outlineOffset: 3,
      },
    }}
  >
    <FiCpu size={24} aria-hidden="true" />
    <Box
      aria-hidden="true"
      sx={{
        position: "absolute",
        top: 10,
        right: 10,
        width: 7,
        height: 7,
        borderRadius: "50%",
        bgcolor: "#fde68a",
        boxShadow: "0 0 8px #f59e0b",
      }}
    />
  </Box>
);

export default FloatingAssistantButton;
