import { useCallback, useEffect, useRef, useState } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import MenuItem from "@mui/material/MenuItem";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { FiEdit2, FiPlus, FiTarget, FiTrash2 } from "react-icons/fi";

import PageIntro from "../PageIntro";
import {
  createGoal,
  deleteGoal,
  errorText,
  fetchGoals,
  formatDate,
  formatMoney,
  updateGoal,
} from "./goalsApi";

const CARD =
  "rounded-xl border border-[var(--border)] bg-[var(--surface-primary)] p-4";

const typeLabels = {
  SAVINGS: "Savings goal",
  EMERGENCY_FUND: "Emergency fund",
  OTHER: "Other goal",
};

const emptyForm = {
  name: "",
  type: "SAVINGS",
  targetAmount: "",
  savedAmount: "",
  targetDate: "",
  notes: "",
};

const goalStatus = (goal) => {
  if (goal.remainingAmount <= 0) return "achieved";
  const date = goal.targetDate ? new Date(goal.targetDate) : null;
  if (date && !Number.isNaN(date.getTime()) && date.getTime() < Date.now()) {
    return "at-risk";
  }
  if (goal.progressPct >= 50) return "on-track";
  if (goal.progressPct > 0) return "behind";
  return "at-risk";
};

const statusTone = (status) => {
  if (status === "achieved" || status === "on-track") return "text-emerald-500";
  if (status === "behind") return "text-amber-500";
  if (status === "at-risk") return "text-rose-500";
  return "text-[var(--text-muted)]";
};

const toDateInput = (value) => {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
};

export const Goals = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const mounted = useRef(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const rows = await fetchGoals();
      if (mounted.current) setGoals(rows);
    } catch (loadError) {
      if (mounted.current) setError(errorText(loadError));
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    load();
    return () => {
      mounted.current = false;
    };
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError("");
    setDialogOpen(true);
  };

  const openEdit = (goal) => {
    setEditing(goal);
    setForm({
      name: goal.name || "",
      type: goal.type || "SAVINGS",
      targetAmount: String(goal.targetAmount ?? ""),
      savedAmount: String(goal.savedAmount ?? ""),
      targetDate: toDateInput(goal.targetDate),
      notes: goal.notes || "",
    });
    setFormError("");
    setDialogOpen(true);
  };

  const saveGoal = async (event) => {
    event.preventDefault();
    const targetAmount = Number(form.targetAmount);
    const savedAmount = form.savedAmount === "" ? 0 : Number(form.savedAmount);

    if (!form.name.trim()) {
      setFormError("Enter a name for the goal.");
      return;
    }
    if (!(targetAmount > 0)) {
      setFormError("Enter a target amount greater than zero.");
      return;
    }
    if (!(savedAmount >= 0)) {
      setFormError("Saved amount cannot be negative.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      type: form.type,
      targetAmount,
      savedAmount,
      notes: form.notes.trim() || undefined,
      ...(form.targetDate ? { targetDate: form.targetDate } : {}),
    };

    setSaving(true);
    setFormError("");

    try {
      if (editing) {
        await updateGoal(editing._id, payload);
        setNotice(`${payload.name} updated.`);
      } else {
        await createGoal(payload);
        setNotice(`${payload.name} added.`);
      }
      setDialogOpen(false);
      await load();
    } catch (saveError) {
      setFormError(errorText(saveError));
    } finally {
      setSaving(false);
    }
  };

  const removeGoal = async (goal) => {
    if (!window.confirm(`Delete the goal "${goal.name}"?`)) return;
    try {
      await deleteGoal(goal._id);
      setNotice("Goal deleted.");
      await load();
    } catch (deleteError) {
      setError(errorText(deleteError));
    }
  };

  return (
    <section className="space-y-5 text-[var(--text-primary)]">
      <PageIntro
        icon={<FiTarget size={15} />}
        title="Goals"
        description="Set savings targets and track how much you have saved"
        action={
          <Button
            variant="contained"
            size="small"
            onClick={openCreate}
            startIcon={<FiPlus size={16} />}
            sx={{ textTransform: "none", fontWeight: 600 }}
          >
            Add goal
          </Button>
        }
      />

      {error && (
        <Alert severity="error" onClose={() => setError("")}>
          {error}
        </Alert>
      )}
      {notice && (
        <Alert severity="success" onClose={() => setNotice("")}>
          {notice}
        </Alert>
      )}

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {[0, 1].map((row) => (
            <div key={row} className={CARD}>
              <Skeleton height={28} />
              <Skeleton height={54} />
            </div>
          ))}
        </div>
      ) : goals.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--border)] px-5 py-10 text-center">
          <FiTarget className="mx-auto mb-3 text-[var(--text-muted)]" size={22} />
          <p className="text-sm font-semibold">No goals saved yet</p>
          <p className="mx-auto mt-1 max-w-md text-xs text-[var(--text-secondary)]">
            Add a savings goal or an emergency fund. Your report will show progress
            against each saved goal.
          </p>
          <Button
            onClick={openCreate}
            variant="contained"
            startIcon={<FiPlus size={15} />}
            sx={{ mt: 2, textTransform: "none", fontWeight: 600 }}
          >
            Add your first goal
          </Button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {goals.map((goal) => {
            const status = goalStatus(goal);
            const progress = Math.max(0, Math.min(100, Number(goal.progressPct) || 0));
            return (
              <article key={goal._id} className={CARD}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-semibold">{goal.name}</h2>
                    <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                      {typeLabels[goal.type] || "Goal"}
                      {goal.targetDate ? ` · target date ${formatDate(goal.targetDate)}` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(goal)}
                      aria-label={`Edit ${goal.name}`}
                      className="rounded-lg p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-tertiary)] hover:text-[var(--text-primary)]"
                    >
                      <FiEdit2 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeGoal(goal)}
                      aria-label={`Delete ${goal.name}`}
                      className="rounded-lg p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-tertiary)] hover:text-rose-500"
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex items-baseline justify-between gap-3">
                  <p className="text-lg font-semibold tabular-nums">
                    {formatMoney(goal.savedAmount)}
                  </p>
                  <p className="text-xs tabular-nums text-[var(--text-secondary)]">
                    of {formatMoney(goal.targetAmount)}
                  </p>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--surface-tertiary)]">
                  <div
                    className="h-full rounded-full bg-[var(--accent-electric)]"
                    style={{ width: `${Math.max(3, progress)}%` }}
                  />
                </div>
                <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2 text-[11px]">
                  <span className={`font-semibold uppercase tracking-wide ${statusTone(status)}`}>
                    {status.replace("-", " ")}
                  </span>
                  <span className="tabular-nums text-[var(--text-secondary)]">
                    {progress}% · {formatMoney(goal.remainingAmount)} left
                  </span>
                </div>
                {goal.notes && (
                  <p className="mt-2 text-[11px] leading-relaxed text-[var(--text-muted)]">
                    {goal.notes}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}

      <Dialog open={dialogOpen} onClose={saving ? undefined : () => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 600, pb: 1 }}>
          {editing ? "Edit goal" : "Add a goal"}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} component="form" onSubmit={saveGoal} id="goal-form">
            {formError && <Alert severity="error">{formError}</Alert>}

            <TextField
              label="Goal name"
              size="small"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="e.g. Emergency fund"
              autoFocus
              required
            />
            <TextField
              select
              label="Goal type"
              size="small"
              value={form.type}
              onChange={(event) => setForm({ ...form, type: event.target.value })}
            >
              <MenuItem value="SAVINGS">Savings goal</MenuItem>
              <MenuItem value="EMERGENCY_FUND">Emergency fund</MenuItem>
              <MenuItem value="OTHER">Other goal</MenuItem>
            </TextField>
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField
                label="Target amount (₹)"
                type="number"
                size="small"
                value={form.targetAmount}
                onChange={(event) =>
                  setForm({ ...form, targetAmount: event.target.value })
                }
                inputProps={{ min: 1, step: 100 }}
                required
              />
              <TextField
                label="Saved so far (₹)"
                type="number"
                size="small"
                value={form.savedAmount}
                onChange={(event) =>
                  setForm({ ...form, savedAmount: event.target.value })
                }
                inputProps={{ min: 0, step: 100 }}
              />
            </div>
            <TextField
              label="Target date (optional)"
              type="date"
              size="small"
              value={form.targetDate}
              onChange={(event) =>
                setForm({ ...form, targetDate: event.target.value })
              }
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="Notes (optional)"
              size="small"
              multiline
              minRows={2}
              value={form.notes}
              onChange={(event) => setForm({ ...form, notes: event.target.value })}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button
            onClick={() => setDialogOpen(false)}
            disabled={saving}
            sx={{ textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="goal-form"
            variant="contained"
            disabled={saving}
            sx={{ textTransform: "none", fontWeight: 600 }}
          >
            {saving ? "Saving…" : editing ? "Save changes" : "Add goal"}
          </Button>
        </DialogActions>
      </Dialog>
    </section>
  );
};

export default Goals;
