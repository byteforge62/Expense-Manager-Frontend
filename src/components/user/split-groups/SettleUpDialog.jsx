import { useEffect, useState } from "react";

import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

// Records a payment between two members. The plan card pre-fills it.

const MODES = ["UPI", "Cash", "Bank Transfer"];

export const SettleUpDialog = ({ open, members = [], preset, onClose, onSubmit }) => {
  const [fromUserId, setFromUserId] = useState("");
  const [toUserId, setToUserId] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentMode, setPaymentMode] = useState("UPI");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    setFromUserId(preset?.fromUser || members[0]?.userId || "");
    setToUserId(preset?.toUser || members[1]?.userId || "");
    setAmount(preset?.amount ? String(preset.amount) : "");
    setPaymentMode("UPI");
    setError("");
  }, [open, preset, members]);

  const handleSubmit = async () => {
    setError("");

    if (!fromUserId || !toUserId || fromUserId === toUserId) {
      setError("Choose two different members.");
      return;
    }

    if (Number(amount) <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }

    setSaving(true);

    try {
      await onSubmit({ fromUserId, toUserId, amount: Number(amount), paymentMode });
      onClose();
    } catch (submitError) {
      setError(
        submitError?.response?.data?.message ||
          submitError?.message ||
          "Could not record the settlement.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle sx={{ fontWeight: 700 }}>Settle up</DialogTitle>

      <DialogContent>
        <Stack spacing={2} sx={{ pt: 0.5 }}>
          <TextField
            select
            label="From"
            value={fromUserId}
            onChange={(event) => setFromUserId(event.target.value)}
            size="small"
            fullWidth
          >
            {members.map((member) => (
              <MenuItem key={member.userId} value={member.userId}>
                {member.name || "Member"}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="To"
            value={toUserId}
            onChange={(event) => setToUserId(event.target.value)}
            size="small"
            fullWidth
          >
            {members.map((member) => (
              <MenuItem key={member.userId} value={member.userId}>
                {member.name || "Member"}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="Amount (₹)"
            type="number"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            size="small"
            fullWidth
            inputProps={{ min: 0, step: "0.01" }}
          />

          <TextField
            select
            label="Payment mode"
            value={paymentMode}
            onChange={(event) => setPaymentMode(event.target.value)}
            size="small"
            fullWidth
          >
            {MODES.map((mode) => (
              <MenuItem key={mode} value={mode}>
                {mode}
              </MenuItem>
            ))}
          </TextField>

          {error && (
            <Typography role="alert" sx={{ fontSize: 12, color: "error.main" }}>
              {error}
            </Typography>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={saving} sx={{ textTransform: "none" }}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={saving}
          sx={{ textTransform: "none", fontWeight: 600 }}
        >
          {saving ? <CircularProgress size={16} sx={{ color: "inherit" }} /> : "Record payment"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default SettleUpDialog;
