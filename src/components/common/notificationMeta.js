import {
  FiAlertTriangle,
  FiCalendar,
  FiInfo,
  FiRepeat,
  FiShield,
  FiTarget,
  FiUpload,
  FiZap,
} from "react-icons/fi";

// Display helpers for the notification bell: icon, deep link and time text.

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

export const metaFor = (notification) => {
  const prefix = String(notification?.type || "").split(".")[0];
  const key = TYPE_PREFIX[prefix] || notification?.category || "system";

  return CATEGORY_META[key] || CATEGORY_META.system;
};

export const relativeTime = (value) => {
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

export const groupByDay = (items) => {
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

export const FILTERS = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "alerts", label: "Alerts" },
];
