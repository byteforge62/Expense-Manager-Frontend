import { memo } from "react";

import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";

import { FiCheck } from "react-icons/fi";

import { metaFor, relativeTime } from "./notificationMeta";

// One alert row: icon, title, two-line message, time and a read shortcut.

export const NotificationRow = memo(function NotificationRow({
  notification,
  onOpen,
  onMarkRead,
}) {
  const meta = metaFor(notification);
  const Icon = meta.icon;
  const unread = !notification.readAt;

  return (
    <Box
      role="button"
      tabIndex={0}
      onClick={() => onOpen(notification)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen(notification);
        }
      }}
      sx={{
        display: "flex",
        gap: 1.25,
        px: 2,
        py: 1.25,
        cursor: "pointer",
        borderTop: 1,
        borderColor: "divider",
        bgcolor: unread ? "action.hover" : "transparent",
        "&:hover": { bgcolor: "action.selected" },
        "&:focus-visible": {
          outline: "2px solid",
          outlineColor: "primary.main",
          outlineOffset: -2,
        },
      }}
    >
      <Box
        sx={{
          width: 28,
          height: 28,
          borderRadius: "8px",
          flexShrink: 0,
          display: "grid",
          placeItems: "center",
          bgcolor: "action.selected",
          color: "primary.main",
        }}
      >
        <Icon size={14} />
      </Box>

      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Stack direction="row" spacing={1} alignItems="baseline">
          <Typography
            sx={{ fontSize: 12.5, fontWeight: unread ? 700 : 600, lineHeight: 1.35 }}
            noWrap
          >
            {notification.title}
          </Typography>
          <Typography
            sx={{ ml: "auto", fontSize: 10.5, color: "text.secondary", flexShrink: 0 }}
          >
            {relativeTime(notification.createdAt)}
          </Typography>
        </Stack>

        {notification.message && (
          <Typography
            sx={{
              mt: 0.25,
              fontSize: 11.5,
              lineHeight: 1.5,
              color: "text.secondary",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {notification.message}
          </Typography>
        )}
      </Box>

      {unread && (
        <Tooltip title="Mark as read">
          <IconButton
            size="small"
            aria-label={`Mark "${notification.title}" as read`}
            onClick={(event) => {
              event.stopPropagation();
              onMarkRead(notification);
            }}
            sx={{ width: 24, height: 24, alignSelf: "center" }}
          >
            <FiCheck size={13} />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
});
