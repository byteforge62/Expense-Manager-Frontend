import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { FiCpu } from "react-icons/fi";

import { AssistantChatCard } from "./dashboard/AssistantChatCard";

// The full-page home of the AI assistant, opened from the floating dashboard
// button. The chat itself is the same card that used to sit in the dashboard.
export const AIAssistantPage = () => (
  <Box
    sx={{
      maxWidth: 880,
      mx: "auto",
      display: "flex",
      flexDirection: "column",
      gap: 2,
    }}
  >
    <Stack direction="row" alignItems="center" spacing={1.25}>
      <Box
        aria-hidden="true"
        sx={{
          width: 38,
          height: 38,
          borderRadius: "12px",
          display: "grid",
          placeItems: "center",
          color: "#fff",
          background:
            "linear-gradient(135deg, #6366f1 0%, #8b5cf6 55%, #f59e0b 130%)",
          boxShadow:
            "0 10px 22px color-mix(in srgb, #6366f1 32%, transparent)",
        }}
      >
        <FiCpu size={18} />
      </Box>
      <Box>
        <Typography
          component="h1"
          sx={{
            fontFamily: "var(--font-display)",
            fontSize: "1.15rem",
            fontWeight: 700,
            letterSpacing: "-0.02em",
            lineHeight: 1.2,
          }}
        >
          AI assistant
        </Typography>
        <Typography sx={{ fontSize: 11.5, color: "text.secondary", mt: 0.2 }}>
          Ask about a category, a budget or the month so far. Replies are based
          on the records in your account.
        </Typography>
      </Box>
    </Stack>

    <AssistantChatCard />
  </Box>
);

export default AIAssistantPage;
