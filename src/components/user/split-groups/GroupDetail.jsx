import { useMemo, useState } from "react";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";

import { FiArrowLeft, FiCopy, FiPlus, FiTrash2, FiUsers } from "react-icons/fi";

import { notify } from "../../../utils/notify";
import { splitGroupApi } from "./splitGroupApi";
import { AddSplitExpenseDialog } from "./AddSplitExpenseDialog";
import { SettleUpDialog } from "./SettleUpDialog";

// One group: the minimum payment plan, the shared bills and the settlements.

const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

const formatDate = (value) => {
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
};

const nameOf = (members, userId) =>
  members.find((member) => String(member.userId) === String(userId))?.name || "Member";

export const GroupDetail = ({ detail, currentUserId, onRefresh, onBack }) => {
  const [expenseOpen, setExpenseOpen] = useState(false);
  const [settlePreset, setSettlePreset] = useState(null);

  const members = useMemo(
    () =>
      (detail?.group?.members || []).map((member) => ({
        userId: String(member.userId),
        name: member.name || "Member",
        email: member.email || "",
      })),
    [detail],
  );

  const activity = useMemo(() => {
    const expenses = (detail?.expenses || []).map((expense) => ({
      id: `expense-${expense._id}`,
      kind: "expense",
      title: expense.title,
      category: expense.category || "General",
      amount: expense.totalAmount,
      date: expense.date,
      paidBy: expense.paidBy,
      raw: expense,
    }));

    const settlements = (detail?.settlements || []).map((settlement) => ({
      id: `settlement-${settlement._id}`,
      kind: "settlement",
      title: `${nameOf(members, settlement.fromUserId)} paid ${nameOf(members, settlement.toUserId)}`,
      category: settlement.paymentMode || "UPI",
      amount: settlement.amount,
      date: settlement.settledAt,
      raw: settlement,
    }));

    return [...expenses, ...settlements].sort(
      (a, b) => new Date(b.date) - new Date(a.date),
    );
  }, [detail, members]);

  if (!detail) {
    return null;
  }

  const { group, settlementPlan = [], myBalance = 0 } = detail;

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(group.inviteCode);
      notify.success("Invite code copied", group.inviteCode);
    } catch {
      notify.error("Could not copy", `Code: ${group.inviteCode}`);
    }
  };

  const addExpense = async (payload) => {
    await splitGroupApi.addExpense(group._id, payload);
    notify.success("Shared expense added", `${payload.title} · ${money(payload.totalAmount)}`);
    await onRefresh();
  };

  const settle = async (payload) => {
    await splitGroupApi.settle(group._id, payload);
    notify.success("Settlement recorded", money(payload.amount));
    await onRefresh();
  };

  const removeExpense = async (expenseId) => {
    if (!window.confirm("Delete this shared expense?")) return;

    try {
      await splitGroupApi.deleteExpense(group._id, expenseId);
      notify.success("Shared expense deleted");
      await onRefresh();
    } catch (error) {
      notify.apiError(error, "Could not delete the expense");
    }
  };

  return (
    <Stack spacing={2}>
      <Stack direction="row" alignItems="center" spacing={1}>
        <IconButton onClick={onBack} aria-label="Back to groups" size="small">
          <FiArrowLeft size={16} />
        </IconButton>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography sx={{ fontFamily: "var(--font-display)", fontSize: "1.15rem", fontWeight: 700 }} noWrap>
            {group.name}
          </Typography>
          <Stack direction="row" alignItems="center" spacing={0.75}>
            <FiUsers size={12} />
            <Typography sx={{ fontSize: 11.5, color: "text.secondary" }}>
              {members.length} members
            </Typography>
          </Stack>
        </Box>

        <Chip
          size="small"
          label={group.inviteCode}
          onDelete={copyInvite}
          deleteIcon={<FiCopy size={12} />}
          sx={{ fontFamily: "monospace", letterSpacing: "0.08em" }}
        />

        <Button
          size="small"
          variant="contained"
          startIcon={<FiPlus size={14} />}
          onClick={() => setExpenseOpen(true)}
          sx={{ textTransform: "none", fontWeight: 600 }}
        >
          Add expense
        </Button>
      </Stack>

      <Paper
        elevation={0}
        sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: "12px" }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.25 }}>
          <Typography sx={{ fontSize: 12.5, fontWeight: 700 }}>
            Simplified settlement plan
          </Typography>
          <Typography
            sx={{
              fontSize: 12,
              fontWeight: 700,
              color: myBalance > 0 ? "success.main" : myBalance < 0 ? "error.main" : "text.secondary",
            }}
          >
            {myBalance > 0
              ? `You are owed ${money(myBalance)}`
              : myBalance < 0
                ? `You owe ${money(Math.abs(myBalance))}`
                : "You are settled"}
          </Typography>
        </Stack>

        {settlementPlan.length === 0 ? (
          <Typography sx={{ fontSize: 12.5, color: "text.secondary" }}>
            All settled — no payments needed.
          </Typography>
        ) : (
          <Stack spacing={1}>
            {settlementPlan.map((transfer) => (
              <Stack
                key={`${transfer.fromUser}-${transfer.toUser}`}
                direction="row"
                alignItems="center"
                spacing={1}
                sx={{ p: 1, borderRadius: "8px", bgcolor: "action.hover" }}
              >
                <Typography sx={{ flex: 1, fontSize: 12.5 }}>
                  <strong>{transfer.fromName}</strong> pays <strong>{transfer.toName}</strong>
                </Typography>
                <Typography sx={{ fontSize: 12.5, fontWeight: 700 }}>
                  {money(transfer.amount)}
                </Typography>
                <Button
                  size="small"
                  onClick={() => setSettlePreset(transfer)}
                  sx={{ textTransform: "none", fontSize: 11.5, minHeight: 26 }}
                >
                  Settle up
                </Button>
              </Stack>
            ))}
          </Stack>
        )}
      </Paper>

      <Paper elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: "12px" }}>
        <Typography sx={{ px: 2, py: 1.25, fontSize: 12.5, fontWeight: 700 }}>
          Activity
        </Typography>
        <Divider />

        {activity.length === 0 && (
          <Typography sx={{ px: 2, py: 3, fontSize: 12.5, color: "text.secondary" }}>
            No shared bills yet. Add the first one.
          </Typography>
        )}

        {activity.map((item) => (
          <Stack
            key={item.id}
            direction="row"
            alignItems="center"
            spacing={1.25}
            sx={{ px: 2, py: 1.1, borderTop: 1, borderColor: "divider" }}
          >
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography sx={{ fontSize: 12.5, fontWeight: 600 }} noWrap>
                {item.title}
              </Typography>
              <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
                {item.kind === "expense"
                  ? `${item.category} · paid by ${nameOf(members, item.paidBy)}`
                  : `Settlement · ${item.category}`}{" "}
                · {formatDate(item.date)}
              </Typography>
            </Box>

            <Typography
              sx={{
                fontSize: 12.5,
                fontWeight: 700,
                color: item.kind === "settlement" ? "success.main" : "text.primary",
              }}
            >
              {money(item.amount)}
            </Typography>

            {item.kind === "expense" && (
              <Tooltip title="Delete shared expense">
                <IconButton
                  size="small"
                  aria-label={`Delete ${item.title}`}
                  onClick={() => removeExpense(item.raw._id)}
                  sx={{ width: 26, height: 26 }}
                >
                  <FiTrash2 size={13} />
                </IconButton>
              </Tooltip>
            )}
          </Stack>
        ))}
      </Paper>

      <AddSplitExpenseDialog
        open={expenseOpen}
        members={members}
        currentUserId={currentUserId}
        onClose={() => setExpenseOpen(false)}
        onSubmit={addExpense}
      />

      <SettleUpDialog
        open={Boolean(settlePreset)}
        members={members}
        preset={settlePreset}
        onClose={() => setSettlePreset(null)}
        onSubmit={settle}
      />
    </Stack>
  );
};

export default GroupDetail;
