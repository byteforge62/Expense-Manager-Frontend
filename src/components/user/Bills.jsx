import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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
import { FiAlertTriangle, FiCalendar, FiCheckCircle, FiClock, FiPlus, FiTrash2 } from "react-icons/fi";
import axiosInstance from "../utils/axiosInstance";
import billCalendar from "../../assets/illustrations/bill-calendar.svg";

const errorText = (error) =>
  error.response?.data?.message || error.message || "The request could not be completed.";

const formatDate = (value) => {
  const date = value ? new Date(value) : null;
  return date && Number.isFinite(date.getTime()) ? date.toLocaleDateString() : "date unavailable";
};

const formatINR = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

const statusOf = (bill) => {
  if (bill.status === "paid") return "paid";
  const due = bill.dueDate ? new Date(bill.dueDate) : null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (due && Number.isFinite(due.getTime()) && due < today) return "overdue";
  return "pending";
};

const STATUS_TONE = {
  overdue: { color: "var(--negative)", soft: "color-mix(in srgb, var(--negative) 12%, transparent)" },
  pending: { color: "var(--warning)", soft: "color-mix(in srgb, var(--warning) 14%, transparent)" },
  paid: { color: "var(--positive)", soft: "color-mix(in srgb, var(--positive) 12%, transparent)" },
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

const StatCard = ({ label, value, tone, icon }) => (
  <Box
    sx={{
      p: 1.5,
      borderRadius: "12px",
      border: 1,
      borderColor: "divider",
      bgcolor: "background.paper",
      display: "flex",
      alignItems: "center",
      gap: 1.25,
    }}
  >
    <Box
      aria-hidden="true"
      sx={{
        width: 34,
        height: 34,
        borderRadius: "10px",
        display: "grid",
        placeItems: "center",
        color: tone,
        bgcolor: `color-mix(in srgb, ${tone} 12%, transparent)`,
        border: 1,
        borderColor: `color-mix(in srgb, ${tone} 22%, transparent)`,
      }}
    >
      {icon}
    </Box>
    <Box sx={{ minWidth: 0 }}>
      <Typography sx={{ fontSize: 10.5, color: "text.secondary", lineHeight: 1.2 }}>{label}</Typography>
      <Typography
        sx={{
          mt: 0.25,
          fontSize: "1.05rem",
          fontWeight: 700,
          fontVariantNumeric: "tabular-nums",
          lineHeight: 1.2,
        }}
      >
        {value}
      </Typography>
    </Box>
  </Box>
);

const chartTooltip = ({ active, payload, label }) => {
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

export const Bills = () => {
  const [bills, setBills] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [form, setForm] = useState({ name: "", amount: "", dueDate: "" });
  const [expenseIds, setExpenseIds] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const sortedBills = useMemo(
    () =>
      [...bills].sort((a, b) => {
        const aDate = new Date(a.dueDate).getTime();
        const bDate = new Date(b.dueDate).getTime();
        const aOverdue = statusOf(a) === "overdue";
        const bOverdue = statusOf(b) === "overdue";
        return Number(bOverdue) - Number(aOverdue) || aDate - bDate;
      }),
    [bills],
  );

  const counts = useMemo(() => {
    return bills.reduce(
      (acc, bill) => {
        const status = statusOf(bill);
        acc[status] += 1;
        if (status !== "paid") acc.due += Number(bill.amount || 0);
        return acc;
      },
      { open: 0, overdue: 0, paid: 0, due: 0 },
    );
  }, [bills]);

  const openCount = counts.open + counts.overdue;
  const overdueCount = counts.overdue;

  // Weekly load for the due-date chart: overdue first, then the next five weeks.
  const loadData = useMemo(() => {
    const buckets = [
      { name: "Overdue", total: 0, color: "var(--negative)" },
      { name: "This week", total: 0, color: "#f59e0b" },
      { name: "Week 2", total: 0, color: "#f59e0b" },
      { name: "Week 3", total: 0, color: "#6366f1" },
      { name: "Week 4", total: 0, color: "#6366f1" },
      { name: "Later", total: 0, color: "#94a3b8" },
    ];
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    bills.forEach((bill) => {
      if (bill.status === "paid") return;
      const due = bill.dueDate ? new Date(bill.dueDate) : null;
      const amount = Number(bill.amount || 0);
      if (!due || !Number.isFinite(due.getTime())) {
        buckets[5].total += amount;
        return;
      }
      const days = Math.floor((due.getTime() - now.getTime()) / 86_400_000);
      if (days < 0) buckets[0].total += amount;
      else if (days <= 6) buckets[1].total += amount;
      else if (days <= 13) buckets[2].total += amount;
      else if (days <= 20) buckets[3].total += amount;
      else if (days <= 27) buckets[4].total += amount;
      else buckets[5].total += amount;
    });

    return buckets;
  }, [bills]);

  const filteredBills = useMemo(
    () =>
      sortedBills.filter((bill) => {
        if (filter === "all") return true;
        const status = statusOf(bill);
        if (filter === "open") return status !== "paid";
        return status === filter;
      }),
    [sortedBills, filter],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [billResponse, expenseResponse] = await Promise.all([
        axiosInstance.get("/bills/me"),
        axiosInstance.get("/expenses/me"),
      ]);
      setBills(Array.isArray(billResponse.data.data) ? billResponse.data.data : []);
      setExpenses(Array.isArray(expenseResponse.data.data) ? expenseResponse.data.data : []);
    } catch (requestError) {
      setError(errorText(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const addBill = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await axiosInstance.post("/bill", {
        name: form.name,
        amount: Number(form.amount),
        dueDate: form.dueDate,
      });
      setForm({ name: "", amount: "", dueDate: "" });
      await load();
    } catch (requestError) {
      setError(errorText(requestError));
    }
  };

  const settleBill = async (bill) => {
    const expenseId = expenseIds[bill._id];
    if (!expenseId) {
      setError("Choose the expense record that represents payment before settling this bill.");
      return;
    }
    setError("");
    try {
      await axiosInstance.patch(`/bill/${bill._id}/settle`, { expenseId });
      await load();
    } catch (requestError) {
      setError(errorText(requestError));
    }
  };

  const deleteBill = async (id) => {
    if (!window.confirm("Delete this bill? This cannot be undone.")) return;
    setError("");
    try {
      await axiosInstance.delete(`/bill/${id}`);
      setBills((current) => current.filter((bill) => bill._id !== id));
    } catch (requestError) {
      setError(errorText(requestError));
    }
  };

  const filters = [
    { id: "all", label: `All ${bills.length}` },
    { id: "open", label: `Open ${openCount}` },
    { id: "overdue", label: `Overdue ${overdueCount}` },
    { id: "paid", label: `Paid ${counts.paid}` },
  ];

  return (
    <Box component="section" sx={{ display: "flex", flexDirection: "column", gap: 2, color: "text.primary" }}>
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
            Planning / Payments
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
            Bills &amp; payments
          </Typography>
          <Typography sx={{ mt: 0.5, fontSize: 12.5, color: "text.secondary" }}>
            Keep due dates visible and link paid bills to an existing expense.
          </Typography>
        </Box>

        <Button
          variant="contained"
          href="#add-bill"
          startIcon={<FiPlus size={15} />}
          sx={{
            textTransform: "none",
            fontWeight: 600,
            borderRadius: "10px",
            boxShadow: "none",
            alignSelf: { xs: "stretch", sm: "auto" },
          }}
        >
          New bill
        </Button>
      </Stack>

      {error && (
        <Box
          role="alert"
          sx={{
            p: 1.5,
            borderRadius: "10px",
            border: 1,
            borderColor: "color-mix(in srgb, var(--negative) 30%, var(--divider))",
            bgcolor: "color-mix(in srgb, var(--negative) 8%, transparent)",
            fontSize: 12.5,
            color: "var(--negative)",
          }}
        >
          {error}
        </Box>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", lg: "repeat(4, minmax(0, 1fr))" },
          gap: 1.25,
        }}
      >
        <StatCard label="Open bills" value={openCount} tone="var(--warning)" icon={<FiClock size={15} />} />
        <StatCard label="Overdue" value={overdueCount} tone="var(--negative)" icon={<FiAlertTriangle size={15} />} />
        <StatCard label="Paid" value={counts.paid} tone="var(--positive)" icon={<FiCheckCircle size={15} />} />
        <StatCard label="Open amount" value={formatINR(counts.due)} tone="var(--primary)" icon={<FiCalendar size={15} />} />
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "minmax(0, 1fr)", xl: "minmax(0, 1.45fr) minmax(300px, 0.75fr)" },
          gap: 2.5,
          alignItems: "start",
        }}
      >
        <Stack spacing={2} sx={{ minWidth: 0 }}>
          {/* Due load chart */}
          <Box
            sx={{
              p: { xs: 1.5, sm: 2 },
              borderRadius: "14px",
              border: 1,
              borderColor: "divider",
              bgcolor: "background.paper",
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="baseline" spacing={2}>
              <Box>
                <Typography
                  component="h2"
                  sx={{ fontFamily: "var(--font-display)", fontSize: "0.95rem", fontWeight: 700 }}
                >
                  Due load
                </Typography>
                <Typography sx={{ fontSize: 11, color: "text.secondary", mt: 0.15 }}>
                  Unpaid bills by week
                </Typography>
              </Box>
              <Typography sx={{ fontSize: 10.5, color: "text.secondary", whiteSpace: "nowrap" }}>
                {openCount} open · {formatINR(counts.due)}
              </Typography>
            </Stack>

            <Box sx={{ mt: 1, height: 150 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={loadData} margin={{ top: 8, right: 4, left: -12, bottom: 0 }}>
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
                  <Tooltip content={chartTooltip} cursor={{ fill: "var(--surface-tertiary)", opacity: 0.5 }} />
                  <Bar dataKey="total" radius={[6, 6, 0, 0]} maxBarSize={34} isAnimationActive={false}>
                    {loadData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Box>

          {/* Timeline */}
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
                  Due-date timeline
                </Typography>
                <Typography sx={{ fontSize: 11, color: "text.secondary", mt: 0.15 }}>
                  {bills.length} tracked
                </Typography>
              </Box>

              <Stack
                direction="row"
                spacing={0.5}
                sx={{
                  p: 0.5,
                  borderRadius: "10px",
                  border: 1,
                  borderColor: "divider",
                  bgcolor: "background.default",
                  overflowX: "auto",
                  maxWidth: "100%",
                }}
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
                      py: 0.5,
                      border: 0,
                      borderRadius: "7px",
                      cursor: "pointer",
                      fontSize: 10.5,
                      fontWeight: 600,
                      whiteSpace: "nowrap",
                      bgcolor: filter === item.id ? "background.paper" : "transparent",
                      color: filter === item.id ? "primary.main" : "text.secondary",
                      boxShadow: filter === item.id ? "var(--shadow-panel)" : "none",
                      transition: "background-color 140ms ease, color 140ms ease",
                    }}
                  >
                    {item.label}
                  </Box>
                ))}
              </Stack>
            </Stack>

            {loading ? (
              <Typography role="status" sx={{ py: 5, fontSize: 12.5, color: "text.secondary" }}>
                Loading bills…
              </Typography>
            ) : filteredBills.length === 0 ? (
              <Stack alignItems="center" spacing={1.5} sx={{ py: 6, textAlign: "center" }}>
                <Box component="img" src={billCalendar} alt="" aria-hidden="true" sx={{ width: 104, height: 90 }} />
                <Box>
                  <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
                    {bills.length === 0 ? "No bills tracked yet" : "No bills in this filter"}
                  </Typography>
                  <Typography sx={{ mt: 0.25, fontSize: 11.5, color: "text.secondary" }}>
                    {bills.length === 0
                      ? "Add a bill to keep its due date visible."
                      : "Pick another filter to see the rest."}
                  </Typography>
                </Box>
              </Stack>
            ) : (
              <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, mt: 1.25 }}>
                {filteredBills.map((bill) => {
                  const status = statusOf(bill);
                  const paid = status === "paid";
                  const overdue = status === "overdue";
                  const tone = STATUS_TONE[status];
                  const due = bill.dueDate ? new Date(bill.dueDate) : null;

                  return (
                    <Box
                      component="li"
                      key={bill._id}
                      sx={{
                        display: "flex",
                        flexDirection: { xs: "column", sm: "row" },
                        alignItems: { xs: "stretch", sm: "center" },
                        justifyContent: "space-between",
                        gap: 1.5,
                        py: 1.35,
                        borderTop: 1,
                        borderColor: "divider",
                        "&:first-of-type": { borderTop: 0 },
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
                            color: tone.color,
                            bgcolor: tone.soft,
                            border: 1,
                            borderColor: `color-mix(in srgb, ${tone.color} 22%, transparent)`,
                          }}
                        >
                          {paid ? <FiCheckCircle size={16} /> : overdue ? <FiAlertTriangle size={16} /> : <FiCalendar size={16} />}
                        </Box>

                        <Box sx={{ minWidth: 0 }}>
                          <Stack direction="row" alignItems="center" spacing={1} sx={{ flexWrap: "wrap" }}>
                            <Typography sx={{ fontSize: 13, fontWeight: 600 }}>{bill.name}</Typography>
                            <Chip
                              size="small"
                              label={overdue ? "Overdue" : bill.status || "pending"}
                              sx={{
                                height: 19,
                                fontSize: 10,
                                fontWeight: 600,
                                textTransform: "capitalize",
                                color: tone.color,
                                bgcolor: tone.soft,
                                border: 1,
                                borderColor: `color-mix(in srgb, ${tone.color} 24%, transparent)`,
                                "& .MuiChip-label": { px: 0.9 },
                              }}
                            />
                          </Stack>
                          <Typography sx={{ mt: 0.25, fontSize: 11, color: "text.secondary" }}>
                            <Box component="span" sx={{ fontWeight: 600, color: "text.primary", fontVariantNumeric: "tabular-nums" }}>
                              {formatINR(bill.amount)}
                            </Box>{" "}
                            · Due {due && Number.isFinite(due.getTime()) ? formatDate(bill.dueDate) : "date unavailable"}
                          </Typography>
                        </Box>
                      </Stack>

                      <Stack direction="row" alignItems="center" spacing={0.75} sx={{ flexWrap: "wrap" }}>
                        {!paid && (
                          <>
                            <Box
                              component="label"
                              htmlFor={`expense-${bill._id}`}
                              sx={{
                                position: "absolute",
                                width: 1,
                                height: 1,
                                overflow: "hidden",
                                clip: "rect(0 0 0 0)",
                                whiteSpace: "nowrap",
                              }}
                            >
                              Expense record for {bill.name}
                            </Box>
                            <Box
                              component="select"
                              id={`expense-${bill._id}`}
                              value={expenseIds[bill._id] || ""}
                              onChange={(event) =>
                                setExpenseIds((current) => ({ ...current, [bill._id]: event.target.value }))
                              }
                              sx={{
                                maxWidth: { xs: "100%", sm: 210 },
                                px: 1,
                                py: 0.75,
                                borderRadius: "8px",
                                border: 1,
                                borderColor: "divider",
                                bgcolor: "background.default",
                                color: "text.primary",
                                fontSize: 11.5,
                              }}
                            >
                              <option value="">Select an existing expense</option>
                              {expenses.map((expense) => (
                                <option key={expense._id} value={expense._id}>
                                  {expense.description || "Expense"} · {expense.amount}
                                </option>
                              ))}
                            </Box>
                            <Button
                              size="small"
                              onClick={() => settleBill(bill)}
                              sx={{
                                textTransform: "none",
                                fontWeight: 600,
                                fontSize: 11.5,
                                borderRadius: "8px",
                                px: 1.25,
                                color: "var(--positive)",
                                bgcolor: "color-mix(in srgb, var(--positive) 10%, transparent)",
                                border: 1,
                                borderColor: "color-mix(in srgb, var(--positive) 24%, transparent)",
                                "&:hover": { bgcolor: "color-mix(in srgb, var(--positive) 16%, transparent)" },
                              }}
                            >
                              Link payment
                            </Button>
                          </>
                        )}
                        <Button
                          aria-label={`Delete ${bill.name}`}
                          onClick={() => deleteBill(bill._id)}
                          sx={{
                            minWidth: 0,
                            p: 0.75,
                            color: "text.secondary",
                            "&:hover": {
                              color: "var(--negative)",
                              bgcolor: "color-mix(in srgb, var(--negative) 10%, transparent)",
                            },
                          }}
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

        {/* Add bill */}
        <Box
          component="aside"
          id="add-bill"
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
          <Stack direction="row" alignItems="center" spacing={1}>
            <Box
              aria-hidden="true"
              sx={{
                width: 32,
                height: 32,
                borderRadius: "10px",
                display: "grid",
                placeItems: "center",
                color: "primary.main",
                bgcolor: "color-mix(in srgb, var(--primary) 12%, transparent)",
              }}
            >
              <FiPlus size={16} />
            </Box>
            <Box>
              <Typography component="h2" sx={{ fontFamily: "var(--font-display)", fontSize: "0.95rem", fontWeight: 700 }}>
                Add a bill
              </Typography>
              <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
                A due date and amount is all you need
              </Typography>
            </Box>
          </Stack>

          <Box component="form" onSubmit={addBill} sx={{ display: "grid", gap: 1.5, mt: 2 }}>
            <Field id="bill-name" label="Bill name">
              <Box
                component="input"
                id="bill-name"
                required
                maxLength={100}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                sx={inputSx}
              />
            </Field>
            <Field id="bill-amount" label="Amount">
              <Box
                component="input"
                id="bill-amount"
                required
                type="number"
                min="0.01"
                step="0.01"
                value={form.amount}
                onChange={(event) => setForm({ ...form, amount: event.target.value })}
                sx={inputSx}
              />
            </Field>
            <Field id="bill-due-date" label="Due date">
              <Box
                component="input"
                id="bill-due-date"
                required
                type="date"
                value={form.dueDate}
                onChange={(event) => setForm({ ...form, dueDate: event.target.value })}
                sx={inputSx}
              />
            </Field>
            <Button
              type="submit"
              variant="contained"
              startIcon={<FiPlus size={15} />}
              sx={{ mt: 0.5, textTransform: "none", fontWeight: 600, borderRadius: "10px", boxShadow: "none" }}
            >
              Add bill
            </Button>
          </Box>

          <Typography sx={{ mt: 2, pt: 1.5, borderTop: 1, borderColor: "divider", fontSize: 11, lineHeight: 1.5, color: "text.secondary" }}>
            Settling a bill links it to an existing expense; it doesn’t create a new expense.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default Bills;
