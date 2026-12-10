import { useCallback, useEffect, useState } from "react";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Paper from "@mui/material/Paper";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

import { FiPlus, FiUsers } from "react-icons/fi";

import { useAppSelector } from "../../../store/hooks";
import { selectUserId } from "../../../store/slices/authSlice";
import { notify } from "../../../utils/notify";
import { splitGroupApi } from "./splitGroupApi";
import { GroupDetail } from "./GroupDetail";

// Split & Groups: the group list, the owed/owe summary and one open group.

const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

const GroupCard = ({ group, active, onOpen }) => (
  <Paper
    component="button"
    type="button"
    onClick={() => onOpen(group._id)}
    elevation={0}
    sx={{
      width: "100%",
      textAlign: "left",
      cursor: "pointer",
      p: 1.75,
      border: 1,
      borderColor: active ? "primary.main" : "divider",
      borderRadius: "12px",
      bgcolor: active ? "action.selected" : "background.paper",
      "&:hover": { borderColor: "primary.main" },
    }}
  >
    <Stack direction="row" alignItems="center" spacing={1}>
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography sx={{ fontSize: 13, fontWeight: 700 }} noWrap>
          {group.name}
        </Typography>
        <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
          {group.memberCount} members · {group.inviteCode}
        </Typography>
      </Box>

      <Typography
        sx={{
          fontSize: 12.5,
          fontWeight: 700,
          color:
            group.myBalance > 0
              ? "success.main"
              : group.myBalance < 0
                ? "error.main"
                : "text.secondary",
        }}
      >
        {group.myBalance > 0
          ? `+${money(group.myBalance)}`
          : group.myBalance < 0
            ? `-${money(Math.abs(group.myBalance))}`
            : "settled"}
      </Typography>
    </Stack>
  </Paper>
);

const CreateOrJoinDialog = ({ open, onClose, onDone }) => {
  const [mode, setMode] = useState("create");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setError("");
    setSaving(true);

    try {
      if (mode === "create") {
        if (!name.trim()) {
          setError("Give the group a name.");
          return;
        }

        const response = await splitGroupApi.create({ name: name.trim() });
        notify.success("Group created", response.data.data.name);
        setName("");
        onDone(response.data.data._id);
      } else {
        if (!code.trim()) {
          setError("Enter an invite code.");
          return;
        }

        const response = await splitGroupApi.join(code.trim().toUpperCase());
        notify.success("Joined group", response.data.data.name);
        setCode("");
        onDone(response.data.data._id);
      }

      onClose();
    } catch (submitError) {
      setError(
        submitError?.response?.data?.message ||
          submitError?.message ||
          "That did not work. Try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle sx={{ fontWeight: 700 }}>
        {mode === "create" ? "New group" : "Join a group"}
      </DialogTitle>

      <DialogContent>
        <Stack spacing={2} sx={{ pt: 0.5 }}>
          <Stack direction="row" spacing={1}>
            <Button
              size="small"
              variant={mode === "create" ? "contained" : "outlined"}
              onClick={() => setMode("create")}
              sx={{ textTransform: "none" }}
            >
              Create
            </Button>
            <Button
              size="small"
              variant={mode === "join" ? "contained" : "outlined"}
              onClick={() => setMode("join")}
              sx={{ textTransform: "none" }}
            >
              Join with code
            </Button>
          </Stack>

          {mode === "create" ? (
            <TextField
              label="Group name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              size="small"
              fullWidth
              placeholder="Goa trip, Flat 4B…"
            />
          ) : (
            <TextField
              label="Invite code"
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase())}
              size="small"
              fullWidth
              placeholder="ABCD2345"
            />
          )}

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
          onClick={submit}
          disabled={saving}
          sx={{ textTransform: "none", fontWeight: 600 }}
        >
          {saving ? (
            <CircularProgress size={16} sx={{ color: "inherit" }} />
          ) : mode === "create" ? (
            "Create group"
          ) : (
            "Join"
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export const SplitGroupsPage = () => {
  const currentUserId = useAppSelector(selectUserId);

  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const loadGroups = useCallback(async () => {
    try {
      const response = await splitGroupApi.list();
      setGroups(response?.data?.data || []);
    } catch (error) {
      notify.apiError(error, "Could not load your groups");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadDetail = useCallback(async (groupId) => {
    if (!groupId) {
      setDetail(null);
      return;
    }

    setDetailLoading(true);

    try {
      const response = await splitGroupApi.detail(groupId);
      setDetail(response?.data?.data || null);
    } catch (error) {
      notify.apiError(error, "Could not load the group");
      setDetail(null);
    } finally {
      setDetailLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  useEffect(() => {
    loadDetail(selectedId);
  }, [selectedId, loadDetail]);

  const refresh = useCallback(async () => {
    await Promise.all([loadGroups(), loadDetail(selectedId)]);
  }, [loadGroups, loadDetail, selectedId]);

  const owed = groups
    .filter((group) => group.myBalance > 0)
    .reduce((sum, group) => sum + group.myBalance, 0);

  const owe = groups
    .filter((group) => group.myBalance < 0)
    .reduce((sum, group) => sum + Math.abs(group.myBalance), 0);

  const handleCreated = async (groupId) => {
    await loadGroups();

    if (groupId) {
      setSelectedId(groupId);
    }
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <Stack direction="row" alignItems="flex-end" justifyContent="space-between" spacing={2}>
        <Box>
          <Typography
            component="h1"
            sx={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", fontWeight: 700, letterSpacing: "-0.03em" }}
          >
            Split &amp; Groups
          </Typography>
          <Typography sx={{ fontSize: 12.5, color: "text.secondary" }}>
            Share bills, then settle with the fewest payments.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<FiPlus size={15} />}
          onClick={() => setDialogOpen(true)}
          sx={{ textTransform: "none", fontWeight: 600 }}
        >
          New group
        </Button>
      </Stack>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5 }}>
        <Paper elevation={0} sx={{ p: 1.75, border: 1, borderColor: "divider", borderRadius: "12px" }}>
          <Typography sx={{ fontSize: 11, fontWeight: 700, color: "text.secondary" }}>
            YOU ARE OWED
          </Typography>
          <Typography sx={{ fontSize: "1.35rem", fontWeight: 700, color: "success.main" }}>
            {money(owed)}
          </Typography>
        </Paper>

        <Paper elevation={0} sx={{ p: 1.75, border: 1, borderColor: "divider", borderRadius: "12px" }}>
          <Typography sx={{ fontSize: 11, fontWeight: 700, color: "text.secondary" }}>
            YOU OWE
          </Typography>
          <Typography sx={{ fontSize: "1.35rem", fontWeight: 700, color: "error.main" }}>
            {money(owe)}
          </Typography>
        </Paper>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 320px) minmax(0, 1fr)" },
          gap: 2,
          alignItems: "start",
        }}
      >
        <Stack spacing={1}>
          {loading &&
            [0, 1, 2].map((row) => (
              <Skeleton key={row} variant="rounded" height={64} sx={{ borderRadius: "12px" }} />
            ))}

          {!loading && groups.length === 0 && (
            <Paper
              elevation={0}
              sx={{ p: 3, border: 1, borderColor: "divider", borderRadius: "12px", textAlign: "center" }}
            >
              <FiUsers size={20} />
              <Typography sx={{ mt: 1, fontSize: 13, fontWeight: 600 }}>
                No groups yet
              </Typography>
              <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
                Create one, or join with an invite code.
              </Typography>
            </Paper>
          )}

          {groups.map((group) => (
            <GroupCard
              key={group._id}
              group={group}
              active={group._id === selectedId}
              onOpen={setSelectedId}
            />
          ))}
        </Stack>

        <Box>
          {detailLoading && (
            <Skeleton variant="rounded" height={280} sx={{ borderRadius: "12px" }} />
          )}

          {!detailLoading && detail && (
            <GroupDetail
              detail={detail}
              currentUserId={currentUserId}
              onRefresh={refresh}
              onBack={() => setSelectedId(null)}
            />
          )}

          {!detailLoading && !detail && (
            <Paper
              elevation={0}
              sx={{ p: 4, border: 1, borderColor: "divider", borderRadius: "12px", textAlign: "center" }}
            >
              <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
                Pick a group
              </Typography>
              <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
                Its bills, balances and settlement plan appear here.
              </Typography>
            </Paper>
          )}
        </Box>
      </Box>

      <CreateOrJoinDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onDone={handleCreated}
      />
    </Box>
  );
};

export default SplitGroupsPage;
