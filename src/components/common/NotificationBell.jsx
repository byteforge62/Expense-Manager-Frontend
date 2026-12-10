import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import Badge from "@mui/material/Badge";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import Popover from "@mui/material/Popover";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";

import {
  FiAlertTriangle,
  FiBell,
  FiCalendar,
  FiCheck,
  FiInfo,
  FiRepeat,
  FiShield,
  FiTarget,
  FiUpload,
  FiZap,
} from "react-icons/fi";

import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  fetchNotifications,
  fetchUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
  selectLiveConnected,
  selectNotificationError,
  selectNotifications,
  selectNotificationStatus,
  selectUnreadCount,
} from "../../store/slices/notificationSlice";
import { useRealtimeNotifications } from "../../hooks/useRealtimeNotifications";
import { notify } from "../../utils/notify";

// Bell popover: grouped alerts, filters, one-click read and deep links.

const CATEGORY_META = {
  budget: { icon: FiTarget, label: "Budget", path: "/private/budget" },
  bill: { icon: FiCalendar, label: "Bill", path: "/private/bills" },
  recurring: { icon: FiRepeat, label: "Recurring", path: "/private/recurring" },
  anomaly: { icon: FiAlertTriangle, label: "Anomaly", path: "/private/transactions" },
  recommendation: { icon: FiZap, label: "Insight", path: "/private/financial-intelligence" },
  statement: { icon: FiUpload, label: "Statement", path: "/private/import" },
  security: { icon: FiShield, label: "Security", path: "/private/settings" },
  system: { icon: FiInfo, label: "System", path: "/private/settings" },
};

const TYPE_PREFIX = {
  budget: "budget",
  bill: "bill",
  recurring: "recurring",
  statement: "statement",
  security: "security",
  login: "security",
  ai: "recommendation",
};

const metaFor = (notification) => {
  const prefix = String(notification?.type || "").split(".")[0];
  const key = TYPE_PREFIX[prefix] || notification?.category || "system";

  return CATEGORY_META[key] || CATEGORY_META.system;
};

const relativeTime = (value) => {
  const then = new Date(value).getTime();

  if (!Number.isFinite(then)) {
    return "";
  }

  const minutes = Math.floor((Date.now() - then) / 60_000);

  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);

  if (days < 7) return `${days}d ago`;

  return new Date(value).toLocaleDateString();
};

const isToday = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return false;
  }

  const now = new Date();

  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
};

const groupByDay = (items) => {
  const today = [];
  const earlier = [];

  items.forEach((item) => {
    (isToday(item.createdAt) ? today : earlier).push(item);
  });

  return [
    { label: "Today", items: today },
    { label: "Earlier", items: earlier },
  ].filter((group) => group.items.length > 0);
};

const FILTERS = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "alerts", label: "Alerts" },
];

export const NotificationBell = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const items = useAppSelector(selectNotifications);
  const unreadCount = useAppSelector(selectUnreadCount);
  const status = useAppSelector(selectNotificationStatus);
  const error = useAppSelector(selectNotificationError);
  const liveConnected = useAppSelector(selectLiveConnected);

  const [anchorEl, setAnchorEl] = useState(null);
  const [filter, setFilter] = useState("all");
  const [pulsing, setPulsing] = useState(false);

  const previousUnread = useRef(unreadCount);
  const pulseTimer = useRef(null);

  useRealtimeNotifications({ enabled: true });

  useEffect(() => {
    dispatch(fetchNotifications());
    dispatch(fetchUnreadCount());
  }, [dispatch]);

  useEffect(() => {
    if (unreadCount > previousUnread.current) {
      setPulsing(true);
      clearTimeout(pulseTimer.current);
      pulseTimer.current = setTimeout(() => setPulsing(false), 2400);
    }

    previousUnread.current = unreadCount;
  }, [unreadCount]);

  useEffect(() => () => clearTimeout(pulseTimer.current), []);

  const open = Boolean(anchorEl);

  const visible = useMemo(() => {
    if (filter === "unread") {
      return items.filter((item) => !item.readAt);
    }

    if (filter === "alerts") {
      return items.filter(
        (item) => item.category === "budget" || item.category === "bill",
      );
    }

    return items;
  }, [filter, items]);

  const groups = useMemo(() => groupByDay(visible), [visible]);
  const loading = status === "loading" && items.length === 0;

  const handleOpen = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const handleItemClick = (notification) => {
    if (!notification.readAt) {
      dispatch(markNotificationRead(notification._id));
    }

    handleClose();
    navigate(metaFor(notification).path);
  };

  const handleMarkOne = (event, notification) => {
    event.stopPropagation();

    if (notification.readAt) {
      return;
    }

    dispatch(markNotificationRead(notification._id));
  };

  const handleMarkAll = async () => {
    const result = await dispatch(markAllNotificationsRead());

    if (markAllNotificationsRead.fulfilled.match(result)) {
      notify.success("All caught up", "Every alert is marked as read.");
    } else {
      notify.error("Could not mark all as read", "Please try again.");
    }
  };

  const handleRetry = () => {
    dispatch(fetchNotifications());
    dispatch(fetchUnreadCount());
  };

  return (
    <>
      <Tooltip title={liveConnected ? "Notifications · live" : "Notifications"}>
        <IconButton
          onClick={handleOpen}
          aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
          aria-haspopup="dialog"
          aria-expanded={open ? "true" : undefined}
          className={pulsing ? "ft-bell-pulse" : undefined}
          sx={{
            width: 38,
            height: 38,
            border: 1,
            borderColor: "divider",
            bgcolor: "background.paper",
            color: "text.secondary",
            "&:hover": { color: "text.primary" },
          }}
        >
          <Badge
            color="error"
            overlap="circular"
            badgeContent={unreadCount > 99 ? "99+" : unreadCount}
            invisible={unreadCount === 0}
            sx={{ "& .MuiBadge-badge": { fontSize: 9.5, height: 16, minWidth: 16 } }}
          >
            <FiBell size={17} />
          </Badge>
        </IconButton>
      </Tooltip>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{
          paper: {
            sx: {
              mt: 1,
              width: 384,
              maxWidth: "calc(100vw - 24px)",
              borderRadius: "14px",
              border: 1,
              borderColor: "divider",
              boxShadow: "0 24px 60px -28px rgba(15, 23, 42, 0.45)",
              overflow: "hidden",
            },
          },
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ px: 2, pt: 1.75, pb: 0.5 }}
        >
          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography
              sx={{
                fontFamily: "var(--font-display)",
                fontSize: "0.98rem",
                fontWeight: 700,
                letterSpacing: "-0.02em",
              }}
            >
              Notifications
            </Typography>
            {unreadCount > 0 && (
              <Box
                sx={{
                  px: 0.75,
                  py: 0.1,
                  borderRadius: 999,
                  fontSize: 10.5,
                  fontWeight: 700,
                  bgcolor: "action.selected",
                  color: "primary.main",
                }}
              >
                {unreadCount} new
              </Box>
            )}
          </Stack>

          <Button
            size="small"
            onClick={handleMarkAll}
            disabled={unreadCount === 0}
            sx={{ fontSize: 11.5, fontWeight: 600, minHeight: 28, px: 1 }}
          >
            Mark all read
          </Button>
        </Stack>

        <Tabs
          value={filter}
          onChange={(_, value) => setFilter(value)}
          variant="fullWidth"
          sx={{ minHeight: 38, borderBottom: 1, borderColor: "divider" }}
        >
          {FILTERS.map((tab) => (
            <Tab
              key={tab.value}
              value={tab.value}
              label={tab.label}
              sx={{ minHeight: 38, fontSize: 12 }}
            />
          ))}
        </Tabs>

        <Box sx={{ maxHeight: 420, overflowY: "auto" }}>
          {loading && (
            <Stack spacing={1.25} sx={{ p: 2 }}>
              {[0, 1, 2].map((row) => (
                <Stack key={row} direction="row" spacing={1.25} alignItems="flex-start">
                  <Skeleton variant="rounded" width={28} height={28} />
                  <Box sx={{ flex: 1 }}>
                    <Skeleton variant="text" width="70%" height={18} />
                    <Skeleton variant="text" width="90%" height={14} />
                  </Box>
                </Stack>
              ))}
            </Stack>
          )}

          {!loading && status === "failed" && (
            <Stack spacing={1} sx={{ p: 2.5, alignItems: "flex-start" }}>
              <Typography sx={{ fontSize: 12.5, color: "text.secondary" }}>
                {error || "Could not load notifications."}
              </Typography>
              <Button size="small" onClick={handleRetry} sx={{ fontSize: 11.5 }}>
                Retry
              </Button>
            </Stack>
          )}

          {!loading && status !== "failed" && visible.length === 0 && (
            <Stack spacing={0.5} sx={{ px: 2.5, py: 4, alignItems: "center" }}>
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: "50%",
                  display: "grid",
                  placeItems: "center",
                  bgcolor: "action.hover",
                  color: "text.secondary",
                  mb: 0.5,
                }}
              >
                <FiCheck size={16} />
              </Box>
              <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
                All caught up
              </Typography>
              <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
                No new alerts
              </Typography>
            </Stack>
          )}

          {!loading &&
            status !== "failed" &&
            groups.map((group) => (
              <Box key={group.label}>
                <Typography
                  sx={{
                    px: 2,
                    pt: 1.5,
                    pb: 0.75,
                    fontSize: 10.5,
                    fontWeight: 700,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: "text.secondary",
                  }}
                >
                  {group.label}
                </Typography>

                {group.items.map((notification) => {
                  const meta = metaFor(notification);
                  const Icon = meta.icon;
                  const unread = !notification.readAt;

                  return (
                    <Box
                      key={notification._id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleItemClick(notification)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          handleItemClick(notification);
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
                            sx={{
                              fontSize: 12.5,
                              fontWeight: unread ? 700 : 600,
                              lineHeight: 1.35,
                            }}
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
                            onClick={(event) => handleMarkOne(event, notification)}
                            sx={{ width: 24, height: 24, alignSelf: "center" }}
                          >
                            <FiCheck size={13} />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Box>
                  );
                })}
              </Box>
            ))}
        </Box>

        <Divider />
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ px: 2, py: 1 }}
        >
          <Typography sx={{ fontSize: 10.5, color: "text.secondary" }}>
            {liveConnected ? "Live updates on" : "Polling every 60s"}
          </Typography>
          <Typography sx={{ fontSize: 10.5, color: "text.secondary" }}>
            {items.length} recent
          </Typography>
        </Stack>
      </Popover>
    </>
  );
};

export default NotificationBell;
