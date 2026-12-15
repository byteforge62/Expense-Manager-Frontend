import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import Button from "@mui/material/Button";
import axiosInstance from "../utils/axiosInstance";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { selectUserId } from "../../store/slices/authSlice";
import {
  fetchRecurring,
  selectAllRecurring,
  selectRecurringStatus,
} from "../../store/slices/incomeSlice";
import {
  FiCalendar,
  FiClock,
  FiEdit2,
  FiPause,
  FiPlay,
  FiPlus,
  FiRefreshCw,
  FiRepeat,
  FiTrash2,
  FiX,
} from "react-icons/fi";

const formatINR = (value, digits = 0) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  })}`;

const monthlyEquivalent = (item) => {
  const amount = Number(item.amount || 0);
  if (item.frequency === "daily") return amount * 30;
  if (item.frequency === "weekly") return amount * 4.33;
  if (item.frequency === "yearly") return amount / 12;
  return amount;
};

const FREQ_TONE = {
  daily: "var(--negative)",
  weekly: "var(--warning)",
  monthly: "var(--primary)",
  yearly: "var(--positive)",
};

const inputSx = {
  width: "100%",
  boxSizing: "border-box",
  px: 1.5,
  py: 1.05,
  borderRadius: "10px",
  border: 1,
  borderColor: "divider",
  bgcolor: "background.default",
  color: "text.primary",
  fontSize: 13,
  outline: "none",
  transition: "border-color 140ms ease, box-shadow 140ms ease",
  "&:focus": {
    borderColor: "primary.main",
    boxShadow: "0 0 0 3px color-mix(in srgb, var(--primary) 16%, transparent)",
  },
};

const Field = ({ id, label, children }) => (
  <Stack spacing={0.6}>
    <Box component="label" htmlFor={id} sx={{ fontSize: 11, fontWeight: 600, color: "text.secondary" }}>
      {label}
    </Box>
    {children}
  </Stack>
);

const StatCard = ({ label, value, hint, tone, icon }) => (
  <Box
    sx={{
      p: 1.5,
      borderRadius: "12px",
      border: 1,
      borderColor: "divider",
      bgcolor: "background.paper",
    }}
  >
    <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
      <Typography sx={{ fontSize: 10.5, fontWeight: 600, color: "text.secondary" }}>{label}</Typography>
      <Box
        aria-hidden="true"
        sx={{
          width: 26,
          height: 26,
          borderRadius: "8px",
          display: "grid",
          placeItems: "center",
          color: tone,
          bgcolor: `color-mix(in srgb, ${tone} 12%, transparent)`,
        }}
      >
        {icon}
      </Box>
    </Stack>
    <Typography
      sx={{
        mt: 0.75,
        fontFamily: "var(--font-display)",
        fontSize: "1.25rem",
        fontWeight: 700,
        letterSpacing: "-0.03em",
        lineHeight: 1.15,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {value}
    </Typography>
    {hint && (
      <Typography sx={{ mt: 0.35, fontSize: 10.5, color: "text.secondary" }} noWrap>
        {hint}
      </Typography>
    )}
  </Box>
);

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <Box
      sx={{
        px: 1.5,
        py: 1,
        borderRadius: "10px",
        border: 1,
        borderColor: "divider",
        bgcolor: "background.paper",
        boxShadow: "var(--shadow-panel)",
      }}
    >
      <Typography sx={{ fontSize: 10.5, color: "text.secondary" }}>{label}</Typography>
      <Typography sx={{ fontSize: 12.5, fontWeight: 700, mt: 0.2 }}>
        {formatINR(payload[0].value)}
      </Typography>
    </Box>
  );
};

const advanceDate = (date, frequency) => {
  const next = new Date(date);
  if (frequency === "daily") next.setDate(next.getDate() + 1);
  else if (frequency === "weekly") next.setDate(next.getDate() + 7);
  else if (frequency === "yearly") next.setFullYear(next.getFullYear() + 1);
  else next.setMonth(next.getMonth() + 1);
  return next;
};

const buildProjection = (items, months) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const buckets = [];
  for (let i = 0; i < months; i += 1) {
    const monthDate = new Date(start.getFullYear(), start.getMonth() + i, 1);
    buckets.push({
      key: `${monthDate.getFullYear()}-${monthDate.getMonth()}`,
      name: monthDate.toLocaleDateString("en-IN", { month: "short" }),
      total: 0,
    });
  }
  const end = new Date(start.getFullYear(), start.getMonth() + months, 1);

  items.forEach((item) => {
    if (item.isActive === false || !item.nextDate) return;
    const amount = Number(item.amount || 0);
    let date = new Date(item.nextDate);
    if (!Number.isFinite(date.getTime())) return;
    // Skip occurrences that are far in the past to keep the loop small.
    if (date < start) {
      const freq = item.frequency || "monthly";
      let guard = 0;
      while (date < start && guard < 500) {
        date = advanceDate(date, freq);
        guard += 1;
      }
    }
    let guard = 0;
    while (date < end && guard < 800) {
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      const bucket = buckets.find((entry) => entry.key === key);
      if (bucket) bucket.total += amount;
      date = advanceDate(date, item.frequency || "monthly");
      guard += 1;
    }
  });

  return buckets;
};

export const RecurringTransactions = () => {
  const dispatch = useAppDispatch();
  const userId = useAppSelector(selectUserId);
  const recurringList = useAppSelector(selectAllRecurring);
  const loading = useAppSelector(selectRecurringStatus) === "loading";

  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [months, setMonths] = useState(6);
  const [formData, setFormData] = useState({
    title: "",
    amount: "",
    category: "",
    frequency: "monthly",
    nextDate: "",
  });

  const fetchRecurringList = () => {
    if (userId) dispatch(fetchRecurring(userId));
  };

  const deleteRecurring = async (id) => {
    try {
      await axiosInstance.delete(`/recurring/${id}`);
      fetchRecurringList();
    } catch (error) {
      console.error("Error Deleting recurring:", error);
    }
  };

  const toggleRecurring = async (id) => {
    try {
      await axiosInstance.patch(`/recurring/toggle/${id}`);
      fetchRecurringList();
    } catch (error) {
      console.error("Error toggling recurring", error);
    }
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const payload = {
        ...formData,
        amount: Number(formData.amount),
        type: "EXPENSE",
      };
      if (editingId) {
        await axiosInstance.put(`/recurring/${editingId}`, payload);
      } else {
        await axiosInstance.post("/recurring", payload);
      }
      await fetchRecurringList();
      handleCancelEdit();
    } catch (error) {
      console.error("Error saving recurring transaction:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (item) => {
    setFormData({
      title: item.title,
      amount: item.amount,
      category: item.category,
      frequency: item.frequency,
      nextDate: item.nextDate ? item.nextDate.slice(0, 10) : "",
    });
    setEditingId(item._id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setFormData({
      title: "",
      amount: "",
      category: "",
      frequency: "monthly",
      nextDate: "",
    });
    setEditingId(null);
  };

  useEffect(() => {
    fetchRecurringList();
  }, [userId]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeItems = useMemo(
    () => recurringList.filter((item) => item.isActive !== false),
    [recurringList],
  );
  const pausedCount = recurringList.length - activeItems.length;
  const monthlyTotal = useMemo(
    () => activeItems.reduce((sum, item) => sum + monthlyEquivalent(item), 0),
    [activeItems],
  );
  const nextDue = useMemo(
    () =>
      [...activeItems]
        .filter((item) => item.nextDate)
        .sort((a, b) => new Date(a.nextDate) - new Date(b.nextDate))[0],
    [activeItems],
  );
  const projection = useMemo(() => buildProjection(recurringList, months), [recurringList, months]);

  const visible = useMemo(
    () =>
      recurringList.filter((item) => {
        if (filter === "active") return item.isActive !== false;
        if (filter === "paused") return item.isActive === false;
        return true;
      }),
    [recurringList, filter],
  );

  const filters = [
    { id: "all", label: `All ${recurringList.length}` },
    { id: "active", label: `Active ${activeItems.length}` },
    { id: "paused", label: `Paused ${pausedCount}` },
  ];

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2, color: "text.primary", pb: 4 }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "flex-end" }}
        spacing={2}
      >
        <Box>
          <Typography
            sx={{
              fontSize: 10.5,
              fontWeight: 700,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: "primary.main",
            }}
          >
            Planning / Schedules
          </Typography>
          <Typography
            component="h1"
            sx={{
              mt: 0.6,
              fontFamily: "var(--font-display)",
              fontSize: { xs: "1.5rem", sm: "1.75rem" },
              fontWeight: 700,
              letterSpacing: "-0.03em",
            }}
          >
            Recurring transactions
          </Typography>
          <Typography sx={{ mt: 0.5, fontSize: 12.5, color: "text.secondary" }}>
            Review upcoming scheduled expenses and update their status.
          </Typography>
        </Box>

        <Chip
          icon={<FiRepeat size={13} />}
          label={`${activeItems.length} active · ${pausedCount} paused`}
          sx={{
            fontSize: 11.5,
            fontWeight: 600,
            bgcolor: activeItems.length > 0 ? "color-mix(in srgb, var(--primary) 10%, transparent)" : "background.paper",
            color: activeItems.length > 0 ? "primary.main" : "text.secondary",
            border: 1,
            borderColor: activeItems.length > 0 ? "color-mix(in srgb, var(--primary) 22%, var(--divider))" : "divider",
            "& .MuiChip-icon": { color: "inherit" },
          }}
        />
      </Stack>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", lg: "repeat(4, minmax(0, 1fr))" },
          gap: 1.25,
        }}
      >
        <StatCard
          label="Schedules"
          value={recurringList.length}
          hint="All saved plans"
          tone="var(--primary)"
          icon={<FiRepeat size={14} />}
        />
        <StatCard
          label="Active"
          value={activeItems.length}
          hint={`${pausedCount} paused`}
          tone="var(--positive)"
          icon={<FiPlay size={14} />}
        />
        <StatCard
          label="Monthly estimate"
          value={formatINR(monthlyTotal)}
          hint="Normalised per month"
          tone="var(--warning)"
          icon={<FiCalendar size={14} />}
        />
        <StatCard
          label="Next due"
          value={
            nextDue
              ? new Date(nextDue.nextDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })
              : "—"
          }
          hint={nextDue?.title || "No active schedule"}
          tone="var(--primary)"
          icon={<FiClock size={14} />}
        />
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "minmax(0, 1fr)", xl: "minmax(0, 1.5fr) minmax(300px, 0.8fr)" },
          gap: 2.5,
          alignItems: "start",
        }}
      >
        <Stack spacing={2} sx={{ minWidth: 0 }}>
          {/* Interactive projection */}
          <Box
            sx={{
              p: { xs: 1.5, sm: 2 },
              borderRadius: "14px",
              border: 1,
              borderColor: "divider",
              bgcolor: "background.paper",
            }}
          >
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "center" }}
              spacing={1.25}
            >
              <Box>
                <Typography
                  component="h2"
                  sx={{ fontFamily: "var(--font-display)", fontSize: "0.95rem", fontWeight: 700 }}
                >
                  Upcoming schedule
                </Typography>
                <Typography sx={{ fontSize: 11, color: "text.secondary", mt: 0.15 }}>
                  Estimated charge per month from active schedules
                </Typography>
              </Box>

              <Stack
                direction="row"
                spacing={0.5}
                sx={{ p: 0.5, borderRadius: "10px", border: 1, borderColor: "divider", bgcolor: "background.default" }}
              >
                {[3, 6, 12].map((value) => (
                  <Box
                    component="button"
                    type="button"
                    key={value}
                    onClick={() => setMonths(value)}
                    aria-pressed={months === value}
                    sx={{
                      px: 1.1,
                      py: 0.45,
                      border: 0,
                      borderRadius: "7px",
                      cursor: "pointer",
                      fontSize: 10.5,
                      fontWeight: 600,
                      bgcolor: months === value ? "background.paper" : "transparent",
                      color: months === value ? "primary.main" : "text.secondary",
                      boxShadow: months === value ? "var(--shadow-panel)" : "none",
                    }}
                  >
                    {value}m
                  </Box>
                ))}
              </Stack>
            </Stack>

            <Box sx={{ mt: 1.25, height: 168 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={projection} margin={{ top: 8, right: 4, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 7" stroke="var(--border-subtle)" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "var(--text-muted)", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "var(--text-muted)", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    width={44}
                    tickFormatter={(value) =>
                      value >= 1000 ? `₹${Math.round(value / 1000)}k` : `₹${value}`
                    }
                  />
                  <Tooltip
                    content={<ChartTooltip />}
                    cursor={{ fill: "var(--surface-tertiary)", opacity: 0.5 }}
                  />
                  <Bar dataKey="total" fill="var(--primary)" radius={[6, 6, 0, 0]} maxBarSize={30} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Box>

          {/* List */}
          <Box
            sx={{
              p: { xs: 1.5, sm: 2 },
              borderRadius: "14px",
              border: 1,
              borderColor: "divider",
              bgcolor: "background.paper",
            }}
          >
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "center" }}
              spacing={1.25}
            >
              <Box>
                <Typography
                  component="h2"
                  sx={{ fontFamily: "var(--font-display)", fontSize: "0.95rem", fontWeight: 700 }}
                >
                  Scheduled expenses
                </Typography>
                <Typography sx={{ fontSize: 11, color: "text.secondary", mt: 0.15 }}>
                  Pause, edit or remove a schedule
                </Typography>
              </Box>

              <Stack
                direction="row"
                spacing={0.5}
                sx={{ p: 0.5, borderRadius: "10px", border: 1, borderColor: "divider", bgcolor: "background.default" }}
              >
                {filters.map((item) => (
                  <Box
                    component="button"
                    type="button"
                    key={item.id}
                    onClick={() => setFilter(item.id)}
                    aria-pressed={filter === item.id}
                    sx={{
                      px: 1.1,
                      py: 0.45,
                      border: 0,
                      borderRadius: "7px",
                      cursor: "pointer",
                      fontSize: 10.5,
                      fontWeight: 600,
                      whiteSpace: "nowrap",
                      bgcolor: filter === item.id ? "background.paper" : "transparent",
                      color: filter === item.id ? "primary.main" : "text.secondary",
                      boxShadow: filter === item.id ? "var(--shadow-panel)" : "none",
                    }}
                  >
                    {item.label}
                  </Box>
                ))}
              </Stack>
            </Stack>

            {loading ? (
              <Stack spacing={1.25} sx={{ mt: 1.5 }}>
                {[1, 2, 3].map((i) => (
                  <Box
                    key={i}
                    className="animate-[shimmer_1.4s_infinite]"
                    sx={{
                      height: 58,
                      borderRadius: "10px",
                      bgcolor: "surface-tertiary",
                      border: 1,
                      borderColor: "divider",
                    }}
                  />
                ))}
              </Stack>
            ) : visible.length === 0 ? (
              <Stack alignItems="center" spacing={1.5} sx={{ py: 7, textAlign: "center" }}>
                <Box
                  aria-hidden="true"
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: "16px",
                    display: "grid",
                    placeItems: "center",
                    color: "text.secondary",
                    bgcolor: "background.default",
                    border: 1,
                    borderColor: "divider",
                  }}
                >
                  <FiRepeat size={24} />
                </Box>
                <Box>
                  <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
                    {recurringList.length === 0 ? "No recurring schedules yet" : "No schedules in this filter"}
                  </Typography>
                  <Typography sx={{ mt: 0.25, fontSize: 11.5, color: "text.secondary" }}>
                    {recurringList.length === 0
                      ? "Add a rent, subscription or bill to see it here."
                      : "Pick another filter to see the rest."}
                  </Typography>
                </Box>
              </Stack>
            ) : (
              <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, mt: 1.25 }}>
                {visible.map((item) => {
                  const isActive = item.isActive !== false;
                  const isEditing = editingId === item._id;
                  const tone = FREQ_TONE[item.frequency] || "var(--primary)";
                  return (
                    <Box
                      component="li"
                      key={item._id}
                      sx={{
                        display: "flex",
                        flexDirection: { xs: "column", sm: "row" },
                        alignItems: { xs: "stretch", sm: "center" },
                        justifyContent: "space-between",
                        gap: 1.5,
                        py: 1.35,
                        px: isEditing ? 1.25 : 0,
                        borderTop: 1,
                        borderColor: "divider",
                        "&:first-of-type": { borderTop: 0 },
                        borderRadius: isEditing ? "10px" : 0,
                        bgcolor: isEditing ? "color-mix(in srgb, var(--warning) 8%, transparent)" : "transparent",
                        opacity: isActive ? 1 : 0.65,
                      }}
                    >
                      <Stack direction="row" alignItems="center" spacing={1.4} sx={{ minWidth: 0 }}>
                        <Box
                          aria-hidden="true"
                          sx={{
                            width: 38,
                            height: 38,
                            flexShrink: 0,
                            borderRadius: "10px",
                            display: "grid",
                            placeItems: "center",
                            color: isActive ? tone : "text.secondary",
                            bgcolor: isActive
                              ? `color-mix(in srgb, ${tone} 12%, transparent)`
                              : "background.default",
                            border: 1,
                            borderColor: isActive
                              ? `color-mix(in srgb, ${tone} 22%, transparent)`
                              : "divider",
                          }}
                        >
                          <FiRepeat size={16} />
                        </Box>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography sx={{ fontSize: 13, fontWeight: 600 }} noWrap>
                            {item.title}
                          </Typography>
                          <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 0.25, flexWrap: "wrap" }}>
                            <Chip
                              size="small"
                              label={item.frequency}
                              sx={{
                                height: 19,
                                fontSize: 10,
                                fontWeight: 600,
                                textTransform: "capitalize",
                                color: tone,
                                bgcolor: `color-mix(in srgb, ${tone} 10%, transparent)`,
                                border: 1,
                                borderColor: `color-mix(in srgb, ${tone} 22%, transparent)`,
                                "& .MuiChip-label": { px: 0.9 },
                              }}
                            />
                            <Typography sx={{ fontSize: 10.5, color: "text.secondary" }}>
                              Next {item.nextDate ? new Date(item.nextDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—"}
                              {item.category ? ` · ${item.category}` : ""}
                            </Typography>
                          </Stack>
                        </Box>
                      </Stack>

                      <Stack direction="row" alignItems="center" spacing={0.5} sx={{ justifyContent: "space-between", flexShrink: 0 }}>
                        <Typography
                          sx={{
                            mr: 1,
                            fontSize: "1rem",
                            fontWeight: 700,
                            fontVariantNumeric: "tabular-nums",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {formatINR(item.amount)}
                        </Typography>
                        <Button
                          aria-label={`Edit ${item.title}`}
                          onClick={() => handleEdit(item)}
                          sx={{ minWidth: 0, p: 0.75, color: "text.secondary", "&:hover": { color: "primary.main", bgcolor: "action.hover" } }}
                        >
                          <FiEdit2 size={14} />
                        </Button>
                        <Button
                          aria-label={isActive ? `Pause ${item.title}` : `Resume ${item.title}`}
                          onClick={() => toggleRecurring(item._id)}
                          sx={{
                            minWidth: 0,
                            p: 0.75,
                            color: isActive ? "var(--warning)" : "var(--positive)",
                            "&:hover": { bgcolor: "action.hover" },
                          }}
                        >
                          {isActive ? <FiPause size={14} /> : <FiPlay size={14} />}
                        </Button>
                        <Button
                          aria-label={`Delete ${item.title}`}
                          onClick={() => deleteRecurring(item._id)}
                          sx={{ minWidth: 0, p: 0.75, color: "text.secondary", "&:hover": { color: "var(--negative)", bgcolor: "action.hover" } }}
                        >
                          <FiTrash2 size={14} />
                        </Button>
                      </Stack>
                    </Box>
                  );
                })}
              </Box>
            )}
          </Box>
        </Stack>

        {/* Form */}
        <Box
          sx={{
            p: { xs: 1.75, sm: 2 },
            borderRadius: "14px",
            border: 1,
            borderColor: "divider",
            bgcolor: "background.paper",
            position: { xl: "sticky" },
            top: { xl: 84 },
          }}
        >
          <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1.25}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Box
                aria-hidden="true"
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: "10px",
                  display: "grid",
                  placeItems: "center",
                  color: editingId ? "var(--warning)" : "primary.main",
                  bgcolor: editingId
                    ? "color-mix(in srgb, var(--warning) 12%, transparent)"
                    : "color-mix(in srgb, var(--primary) 12%, transparent)",
                }}
              >
                {editingId ? <FiEdit2 size={15} /> : <FiPlus size={16} />}
              </Box>
              <Box>
                <Typography component="h2" sx={{ fontFamily: "var(--font-display)", fontSize: "0.95rem", fontWeight: 700 }}>
                  {editingId ? "Edit schedule" : "Add a schedule"}
                </Typography>
                <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
                  {editingId ? "Update the details and save" : "Rent, subscriptions and regular bills"}
                </Typography>
              </Box>
            </Stack>
            {editingId && (
              <Button
                aria-label="Cancel edit"
                onClick={handleCancelEdit}
                sx={{ minWidth: 0, p: 0.75, color: "text.secondary" }}
              >
                <FiX size={16} />
              </Button>
            )}
          </Stack>

          <Box component="form" onSubmit={handleSubmit} sx={{ display: "grid", gap: 1.5, mt: 2 }}>
            <Field id="recurring-title" label="Title">
              <Box
                component="input"
                id="recurring-title"
                name="title"
                type="text"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Rent"
                required
                sx={inputSx}
              />
            </Field>

            <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.25 }}>
              <Field id="recurring-amount" label="Amount (₹)">
                <Box
                  component="input"
                  id="recurring-amount"
                  name="amount"
                  type="number"
                  value={formData.amount}
                  onChange={handleChange}
                  placeholder="0.00"
                  required
                  sx={inputSx}
                />
              </Field>
              <Field id="recurring-frequency" label="Frequency">
                <Box
                  component="select"
                  id="recurring-frequency"
                  name="frequency"
                  value={formData.frequency}
                  onChange={handleChange}
                  sx={{ ...inputSx, appearance: "none", cursor: "pointer" }}
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </Box>
              </Field>
            </Box>

            <Field id="recurring-category" label="Category">
              <Box
                component="input"
                id="recurring-category"
                name="category"
                type="text"
                value={formData.category}
                onChange={handleChange}
                placeholder="e.g. Housing"
                sx={inputSx}
              />
            </Field>

            <Field id="recurring-next-date" label="Next date">
              <Box
                component="input"
                id="recurring-next-date"
                name="nextDate"
                type="date"
                value={formData.nextDate}
                onChange={handleChange}
                required
                sx={inputSx}
              />
            </Field>

            <Button
              type="submit"
              variant="contained"
              disabled={submitting}
              startIcon={submitting ? <FiRefreshCw size={15} className="animate-spin" /> : <FiPlus size={15} />}
              sx={{ mt: 0.5, textTransform: "none", fontWeight: 600, borderRadius: "10px", boxShadow: "none" }}
            >
              {submitting ? "Saving..." : editingId ? "Save changes" : "Add schedule"}
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default RecurringTransactions;
