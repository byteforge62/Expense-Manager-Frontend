import Box from "@mui/material/Box";
import { FiCpu } from "react-icons/fi";

import { AssistantChatCard } from "./dashboard/AssistantChatCard";
import PageIntro from "./PageIntro";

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
    <PageIntro
      icon={<FiCpu size={15} />}
      title="AI assistant"
      description="Ask about a category, a budget or the month so far"
    />

    <AssistantChatCard />
  </Box>
);

export default AIAssistantPage;
