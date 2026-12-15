import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import axiosInstance from "../utils/axiosInstance";

import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";

import { FiClock, FiRefreshCw, FiWifi } from "react-icons/fi";

const REFRESH_MS = 30000;

const extractPings = (response) => {
  const payload = response?.data?.data ?? response?.data;
  return Array.isArray(payload) ? payload : [];
};

const formatDuration = (ms) => {
  const value = Number(ms) || 0;
  if (value < 1) return `${Math.round(value * 1000)} ms`;
  if (value < 1000) return `${value.toFixed(1)} ms`;
  return `${(value / 1000).toFixed(1)} s`;
};

export const HealthPings = () => {
  const [pings, setPings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async (initial = false) => {
    if (initial) {
      setLoading(true);
    } else {
      setRefreshing(true);
    }

    try {
      const res = await axiosInstance.get("/ops/pings", {
        params: { limit: 50, _t: Date.now() },
      });
      setPings(extractPings(res));
      setError(null);
    } catch (err) {
      setError(
        err?.response?.data?.message || err?.message || "Failed to fetch health pings",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load(true);
    const timer = setInterval(() => load(false), REFRESH_MS);
    return () => clearInterval(timer);
  }, [load]);

  const lastPing = pings[0];

  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      sx={{ pb: 5, color: "text.primary", "& > :not(style)": { mb: 3.5 } }}
    >
      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", md: "center" }}
        spacing={2}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 600, letterSpacing: -0.5 }}>
            Health pings
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
            Recent requests to <code>GET /health</code>, newest first. This list
            resets when the backend restarts.
          </Typography>
        </Box>

        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Chip
            icon={<FiWifi size={13} />}
            label={lastPing ? `Last ping ${new Date(lastPing.at).toLocaleTimeString()}` : "No pings yet"}
            sx={{
              fontSize: "11px",
              fontWeight: 600,
              bgcolor: lastPing ? "rgba(16,185,129,0.1)" : "action.hover",
              color: lastPing ? "#059669" : "text.secondary",
              border: 1,
              borderColor: lastPing ? "rgba(16,185,129,0.25)" : "divider",
              "& .MuiChip-icon": { color: "inherit" },
            }}
          />
          <Button
            variant="outlined"
            size="small"
            onClick={() => load(false)}
            disabled={refreshing}
            startIcon={<FiRefreshCw size={14} />}
            sx={{ textTransform: "none", fontWeight: 600, borderRadius: 1.5 }}
          >
            {refreshing ? "Refreshing..." : "Refresh"}
          </Button>
        </Stack>
      </Stack>

      <Card
        sx={{
          borderRadius: 1.5,
          bgcolor: "background.paper",
          border: 1,
          borderColor: "divider",
          boxShadow: "none",
          overflow: "hidden",
        }}
      >
        {loading ? (
          <Stack alignItems="center" justifyContent="center" sx={{ py: 10 }} spacing={2}>
            <CircularProgress size={36} sx={{ color: "#6366f1" }} />
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              Loading health pings...
            </Typography>
          </Stack>
        ) : error ? (
          <Stack alignItems="center" justifyContent="center" sx={{ py: 10 }} spacing={2}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Health pings unavailable
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary", textAlign: "center", maxWidth: 420 }}>
              {error}
            </Typography>
            <Button
              variant="outlined"
              size="small"
              onClick={() => load(true)}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              Try again
            </Button>
          </Stack>
        ) : pings.length === 0 ? (
          <Stack alignItems="center" justifyContent="center" sx={{ py: 10 }} spacing={1.5}>
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: 1.5,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: "action.hover",
                border: 1,
                borderColor: "divider",
                color: "text.disabled",
              }}
            >
              <FiWifi size={28} />
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              No health pings recorded
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary", textAlign: "center", maxWidth: 420 }}>
              No request has reached <code>GET /health</code> since this backend
              instance started. The keep-warm job pings it every 5 minutes.
            </Typography>
          </Stack>
        ) : (
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "action.hover" }}>
                  {["Time", "Status", "Took", "Source"].map((head) => (
                    <TableCell
                      key={head}
                      sx={{
                        px: 3,
                        py: 2,
                        fontSize: "11px",
                        fontWeight: 600,
                        color: "text.disabled",
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                        borderBottom: "none",
                      }}
                    >
                      {head}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {pings.map((ping, index) => {
                  const ok = Number(ping.status) === 200;

                  return (
                    <TableRow
                      key={`${ping.at}-${index}`}
                      sx={{
                        borderTop: 1,
                        borderColor: "divider",
                        "&:last-child": { borderBottom: "none" },
                        "&:hover": { bgcolor: "action.hover" },
                      }}
                    >
                      <TableCell sx={{ px: 3, py: 1.75, borderBottom: "none" }}>
                        <Stack direction="row" alignItems="center" spacing={1.25}>
                          <FiClock size={13} style={{ opacity: 0.5 }} />
                          <Typography sx={{ fontSize: "12.5px", fontFamily: "monospace" }}>
                            {new Date(ping.at).toLocaleString()}
                          </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell sx={{ px: 3, py: 1.75, borderBottom: "none" }}>
                        <Box
                          component="span"
                          sx={{
                            fontSize: "11px",
                            fontWeight: 600,
                            px: 1.25,
                            py: 0.5,
                            borderRadius: 1.5,
                            border: 1,
                            bgcolor: ok ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)",
                            borderColor: ok ? "rgba(16,185,129,0.25)" : "rgba(239,68,68,0.25)",
                            color: ok ? "#059669" : "#dc2626",
                          }}
                        >
                          {ping.status} {ok ? "OK" : "Failed"}
                        </Box>
                      </TableCell>
                      <TableCell sx={{ px: 3, py: 1.75, fontSize: "12.5px", color: "text.secondary", borderBottom: "none" }}>
                        {formatDuration(ping.durationMs)}
                      </TableCell>
                      <TableCell sx={{ px: 3, py: 1.75, fontSize: "12.5px", color: "text.secondary", borderBottom: "none" }}>
                        {ping.source || "unknown"}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>
    </Box>
  );
};

export default HealthPings;
