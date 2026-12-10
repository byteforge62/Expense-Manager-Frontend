import { useMemo, useState } from "react";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

// Equal, exact and percentage splits with live validation of the remainder.

const SPLIT_TYPES = [
  { value: "EQUAL", label: "Equal split" },
  { value: "EXACT", label: "Exact amounts" },
  { value: "PERCENTAGE", label: "Percentage" },
];

const toPaise = (value) => Math.round(Number(value || 0) * 100);

const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

export const AddSplitExpenseDialog = ({
  open,
  members = [],
  currentUserId,
  onClose,
  onSubmit,
}) => {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("General");
  const [totalAmount, setTotalAmount] = useState("");
  const [paidBy, setPaidBy] = useState(currentUserId || members[0]?.userId || "");
  const [splitType, setSplitType] = useState("EQUAL");
  const [values, setValues] = useState({});
  const [syncToPersonal, setSyncToPersonal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const total = Number(totalAmount || 0);

  const shares = useMemo(() => {
    if (splitType === "EQUAL") {
      const count = members.length || 1;
      return members.map((member) => ({
        userId: member.userId,
        owedAmount: Math.round((toPaise(total) / count)) / 100,
        percentage: Number((100 / count).toFixed(4)),
      }));
    }

    return members.map((member) => {
      const raw = Number(values[member.userId] || 0);

      return splitType === "EXACT"
        ? { userId: member.userId, owedAmount: raw, percentage: 0 }
        : {
            userId: member.userId,
            percentage: raw,
            owedAmount: Math.round((toPaise(total) * raw) / 100) / 100,
          };
    });
  }, [members, splitType, total, values]);

  const assigned = shares.reduce(
    (sum, share) =>
      sum + (splitType === "PERCENTAGE" ? Number(share.percentage) : toPaise(share.owedAmount)),
    0,
  );

  const target = splitType === "PERCENTAGE" ? 100 : toPaise(total);
  const remaining = target - assigned;
  const balanced = Math.abs(remaining) <= (splitType === "PERCENTAGE" ? 0.01 : 1);

  const reset = () => {
    setTitle("");
    setCategory("General");
    setTotalAmount("");
    setPaidBy(currentUserId || members[0]?.userId || "");
    setSplitType("EQUAL");
    setValues({});
    setSyncToPersonal(false);
    setError("");
  };

  const handleClose = () => {
    if (saving) return;
    reset();
    onClose();
  };

  const handleSubmit = async () => {
    setError("");

    if (!title.trim()) {
      setError("Give the bill a title.");
      return;
    }

    if (total <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }

    if (!balanced) {
      setError(
        splitType === "PERCENTAGE"
          ? `Percentages must add up to 100. Remaining: ${remaining.toFixed(2)}%`
          : `Amounts must add up to ${money(total)}. Remaining: ${money(remaining / 100)}`,
      );
      return;
    }

    setSaving(true);

    try {
      await onSubmit({
        title: title.trim(),
        category: category.trim() || "General",
        totalAmount: total,
        paidBy,
        splitType,
        splits: splitType === "EQUAL" ? [] : shares,
        syncToPersonal,
      });

      reset();
      onClose();
    } catch (submitError) {
      setError(
        submitError?.response?.data?.message ||
          submitError?.message ||
          "Could not add the shared expense.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 700 }}>Add shared expense</DialogTitle>

      <DialogContent>
        <Stack spacing={2} sx={{ pt: 0.5 }}>
          <TextField
            label="Title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Dinner, cab, groceries…"
            fullWidth
            size="small"
          />

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
            <TextField
              label="Amount (₹)"
              type="number"
              value={totalAmount}
              onChange={(event) => setTotalAmount(event.target.value)}
              fullWidth
              size="small"
              inputProps={{ min: 0, step: "0.01" }}
            />
            <TextField
              label="Category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              fullWidth
              size="small"
            />
          </Stack>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
            <TextField
              select
              label="Paid by"
              value={paidBy}
              onChange={(event) => setPaidBy(event.target.value)}
              fullWidth
              size="small"
            >
              {members.map((member) => (
                <MenuItem key={member.userId} value={member.userId}>
                  {member.name || "Member"}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              label="Split"
              value={splitType}
              onChange={(event) => {
                setSplitType(event.target.value);
                setValues({});
              }}
              fullWidth
              size="small"
            >
              {SPLIT_TYPES.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
          </Stack>

          <Box>
            <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "text.secondary", mb: 0.75 }}>
              {splitType === "PERCENTAGE" ? "PERCENTAGE PER MEMBER" : "SHARE PER MEMBER"}
            </Typography>

            <Stack spacing={1}>
              {members.map((member) => (
                <Stack key={member.userId} direction="row" spacing={1.5} alignItems="center">
                  <Typography sx={{ flex: 1, fontSize: 12.5 }} noWrap>
                    {member.name || "Member"}
                  </Typography>

                  {splitType === "EQUAL" ? (
                    <Typography sx={{ fontSize: 12.5, fontWeight: 600 }}>
                      {money(shares.find((share) => share.userId === member.userId)?.owedAmount)}
                    </Typography>
                  ) : (
                    <TextField
                      type="number"
                      size="small"
                      value={values[member.userId] ?? ""}
                      onChange={(event) =>
                        setValues((current) => ({
                          ...current,
                          [member.userId]: event.target.value,
                        }))
                      }
                      sx={{ width: 130 }}
                      inputProps={{ min: 0, step: "0.01" }}
                      placeholder={splitType === "PERCENTAGE" ? "%" : "₹"}
                    />
                  )}
                </Stack>
              ))}
            </Stack>

            <Typography
              sx={{
                mt: 1,
                fontSize: 11.5,
                fontWeight: 600,
                color: balanced ? "success.main" : "error.main",
              }}
            >
              {balanced
                ? "Split adds up exactly."
                : splitType === "PERCENTAGE"
                  ? `Remaining: ${remaining.toFixed(2)}%`
                  : `Remaining: ${money(remaining / 100)}`}
            </Typography>
          </Box>

          <FormControlLabel
            control={
              <Checkbox
                size="small"
                checked={syncToPersonal}
                onChange={(event) => setSyncToPersonal(event.target.checked)}
              />
            }
            label={
              <Typography sx={{ fontSize: 12.5 }}>
                Also log my share in my Personal Expenses
              </Typography>
            }
          />

          {error && (
            <Typography role="alert" sx={{ fontSize: 12, color: "error.main" }}>
              {error}
            </Typography>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} disabled={saving} sx={{ textTransform: "none" }}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={saving}
          sx={{ textTransform: "none", fontWeight: 600 }}
        >
          {saving ? <CircularProgress size={16} sx={{ color: "inherit" }} /> : "Add expense"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddSplitExpenseDialog;
