import { useState } from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Skeleton from "@mui/material/Skeleton";
import { Link as RouterLink } from "react-router-dom";
import {
  FiArrowUpRight,
  FiCalendar,
  FiChevronDown,
  FiChevronUp,
  FiShoppingBag,
} from "react-icons/fi";

import axiosInstance from "../../utils/axiosInstance";
import {
  readCachedList,
  writeCachedList,
} from "./dashboardExtrasCache";

// Bills and purchases share one section. Each block shows two entries on a
// dotted side rail; the rest sit behind "Show all" and load once into a small
// cache, so opening them again is instant.
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const INITIAL_VISIBLE = 2;

const SectionLink = ({ to, children }) => (
  <Box
    component={RouterLink}
    to={to}
    sx={{
      display: "inline-flex",
      alignItems: "center",
      gap: 0.5,
      mt: 1,
      fontSize: 11.5,
      fontWeight: 600,
      color: "primary.main",
      textDecoration: "none",
      "&:hover": { textDecoration: "underline" },
    }}
  >
    {children} <FiArrowUpRight size={13} />
  </Box>
);

const ShowToggle = ({ expanded, count, onClick, disabled }) => (
  <Box
    component="button"
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-expanded={expanded}
    sx={{
      display: "inline-flex",
      alignItems: "center",
      gap: 0.5,
      mt: 0.75,
      px: 1.1,
      py: 0.45,
      border: 1,
      borderColor: "divider",
      borderRadius: "999px",
      bgcolor: "background.paper",
      color: "text.secondary",
      fontSize: 10.5,
      fontWeight: 600,
      cursor: disabled ? "wait" : "pointer",
      opacity: disabled ? 0.6 : 1,
      transition:
        "color 140ms ease, border-color 140ms ease, background-color 140ms ease",
      "&:hover, &:focus-visible": {
        color: "primary.main",
        borderColor: "primary.main",
        bgcolor: "action.hover",
      },
    }}
  >
    {expanded
      ? "Show fewer"
      : disabled
        ? "Loading..."
        : `Show all ${count}`}
    {expanded ? <FiChevronUp size={12} /> : <FiChevronDown size={12} />}
  </Box>
);

// One dot on the side rail, joined by a faint vertical line.
const RailDot = ({ color, isLast }) => (
  <Box
    aria-hidden="true"
    sx={{
      position: "relative",
      width: 14,
      flexShrink: 0,
      display: "flex",
      justifyContent: "center",
      "&::before": {
        content: '""',
        position: "absolute",
        top: 0,
        bottom: isLast ? "50%" : 0,
        width: "1px",
        bgcolor: "divider",
      },
      "&::after": {
        content: '""',
        position: "relative",
        mt: "7px",
        width: 8,
        height: 8,
        borderRadius: "50%",
        bgcolor: color,
        boxShadow: `0 0 0 3px color-mix(in srgb, ${color} 18%, transparent)`,
      },
    }}
  />
);

const BlockCard = ({ children, tint }) => (
  <Box
    sx={{
      position: "relative",
      overflow: "hidden",
      borderRadius: "12px",
      border: 1,
      borderColor: `color-mix(in srgb, ${tint} 18%, var(--divider))`,
      background: `linear-gradient(145deg, color-mix(in srgb, ${tint} 7%, var(--surface-primary)) 0%, var(--surface-primary) 62%)`,
      p: { xs: 1.25, sm: 1.5 },
    }}
  >
    <Box
      aria-hidden="true"
      sx={{
        position: "absolute",
        top: -30,
        right: -24,
        width: 110,
        height: 110,
        borderRadius: "50%",
        background: `radial-gradient(circle, color-mix(in srgb, ${tint} 18%, transparent) 0%, transparent 70%)`,
        pointerEvents: "none",
      }}
    />
    <Box sx={{ position: "relative" }}>{children}</Box>
  </Box>
);

const IconBadge = ({ tint, children }) => (
  <Box
    aria-hidden="true"
    sx={{
      width: 26,
      height: 26,
      borderRadius: "8px",
      display: "grid",
      placeItems: "center",
      color: tint,
      bgcolor: `color-mix(in srgb, ${tint} 14%, transparent)`,
      border: 1,
      borderColor: `color-mix(in srgb, ${tint} 24%, transparent)`,
      flexShrink: 0,
    }}
  >
    {children}
  </Box>
);

export const MoneyFlow = ({
  bills = [],
  billsLoading,
  purchaseSummary,
  purchasesLoading,
  formatCurrency,
  monthLabel,
  recentPurchases = [],
  userId,
}) => {
  const [expandedBills, setExpandedBills] = useState(false);
  const [expandedPurchases, setExpandedPurchases] = useState(false);
  const [extraBills, setExtraBills] = useState(null);
  const [extraPurchases, setExtraPurchases] = useState(null);
  const [loadingMore, setLoadingMore] = useState(null);

  const billList = extraBills ?? bills;
  const purchaseList = extraPurchases ?? recentPurchases;

  const billsTotal = billList.reduce(
    (sum, bill) => sum + Number(bill.amount || 0),
    0,
  );
  const totals = purchaseSummary?.totals;
  const topMerchant = purchaseSummary?.byMerchant?.[0];

  const visibleBills = expandedBills
    ? billList
    : billList.slice(0, INITIAL_VISIBLE);
  const visiblePurchases = expandedPurchases
    ? purchaseList
    : purchaseList.slice(0, INITIAL_VISIBLE);

  const toggleBills = async () => {
    if (expandedBills) {
      setExpandedBills(false);
      return;
    }

    setExpandedBills(true);

    const cached = readCachedList(`bills:${userId}`);

    if (cached?.length > INITIAL_VISIBLE) {
      setExtraBills(cached);
      return;
    }

    // The dashboard loads up to 20 bills. Fewer than 20 means the full list is
    // already here, so opening the section needs no request.
    if (billList.length > INITIAL_VISIBLE && bills.length < 20) return;

    setLoadingMore("bills");

    try {
      const dueBefore = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 10);
      const res = await axiosInstance.get("/bills/me", {
        params: {
          status: "pending",
          dueBefore,
          sortBy: "dueDate",
          sortOrder: "asc",
          limit: 50,
        },
        skipGlobalLoader: true,
      });
      const items = res?.data?.data;
      const list = Array.isArray(items) ? items : [];
      setExtraBills(list);
      writeCachedList(`bills:${userId}`, list);
    } catch {
      // Keep the entries already on screen when the extra load fails.
    } finally {
      setLoadingMore(null);
    }
  };

  const togglePurchases = async () => {
    if (expandedPurchases) {
      setExpandedPurchases(false);
      return;
    }

    setExpandedPurchases(true);

    const cached = readCachedList(`purchases:${userId}`);

    if (cached?.length > INITIAL_VISIBLE) {
      setExtraPurchases(cached);
      return;
    }

    // The dashboard loads the latest 5 purchases. Fewer than 5 means the full
    // list is already here, so opening the section needs no request.
    if (purchaseList.length > INITIAL_VISIBLE && recentPurchases.length < 5) {
      return;
    }

    setLoadingMore("purchases");

    try {
      const res = await axiosInstance.get("/purchases/me", {
        params: {
          sortBy: "purchaseDate",
          sortOrder: "desc",
          limit: 20,
        },
        skipGlobalLoader: true,
      });
      const items = res?.data?.data;
      const list = Array.isArray(items) ? items : [];
      setExtraPurchases(list);
      writeCachedList(`purchases:${userId}`, list);
    } catch {
      // Keep the entries already on screen when the extra load fails.
    } finally {
      setLoadingMore(null);
    }
  };

  return (
    <Box
      component="section"
      aria-labelledby="obligations-heading"
      sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}
    >
      {/* ── Bills, on a dotted side rail ── */}
      <BlockCard tint="#f59e0b">
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="flex-start"
          spacing={2}
        >
          <Box sx={{ minWidth: 0 }}>
            <Stack direction="row" alignItems="center" spacing={0.85}>
              <IconBadge tint="#f59e0b">
                <FiCalendar size={14} />
              </IconBadge>
              <Typography
                id="obligations-heading"
                component="h2"
                sx={{ fontSize: 13, fontWeight: 600 }}
              >
                Upcoming bills
              </Typography>
            </Stack>
            <Typography sx={{ fontSize: 11, color: "text.secondary", mt: 0.35 }}>
              Pending, due in the next 30 days
            </Typography>
          </Box>

          <Stack alignItems="flex-end" sx={{ flexShrink: 0 }}>
            <Typography
              sx={{
                fontSize: 13,
                fontWeight: 700,
                fontVariantNumeric: "tabular-nums",
                whiteSpace: "nowrap",
              }}
            >
              {formatCurrency(billsTotal)}
            </Typography>
            <Typography sx={{ fontSize: 10, color: "text.secondary" }}>
              {billList.length} due
            </Typography>
          </Stack>
        </Stack>

        {billsLoading ? (
          <Stack spacing={1} sx={{ mt: 1.25 }}>
            <Skeleton height={32} />
            <Skeleton height={32} width="82%" />
          </Stack>
        ) : billList.length === 0 ? (
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            sx={{
              mt: 1.25,
              px: 1.25,
              py: 1,
              borderRadius: "10px",
              border: "1px dashed",
              borderColor: "divider",
              color: "text.secondary",
            }}
          >
            <FiCalendar size={14} />
            <Typography sx={{ fontSize: 11.5 }}>
              No pending bills in the next 30 days.
            </Typography>
          </Stack>
        ) : (
          <>
            <Box
              component="ol"
              sx={{ listStyle: "none", m: 0, p: 0, mt: 1 }}
            >
              {visibleBills.map((bill, index) => {
                const due = new Date(bill.dueDate);
                const isLast = index === visibleBills.length - 1;

                return (
                  <Box
                    component="li"
                    key={bill._id}
                    sx={{
                      display: "flex",
                      alignItems: "stretch",
                      gap: 1,
                      pb: isLast ? 0 : 0.35,
                    }}
                  >
                    <RailDot color="#f59e0b" isLast={isLast} />

                    <Box
                      sx={{
                        flex: 1,
                        minWidth: 0,
                        display: "grid",
                        gridTemplateColumns: "minmax(0, 1fr) auto",
                        alignItems: "center",
                        columnGap: 1.5,
                        py: 0.45,
                        px: 1,
                        borderRadius: "8px",
                        transition: "background-color 140ms ease",
                        "&:hover": { bgcolor: "action.hover" },
                      }}
                    >
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          sx={{ fontSize: 12, fontWeight: 600 }}
                          noWrap
                        >
                          {bill.name}
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: 10,
                            color: "text.secondary",
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          {String(due.getDate()).padStart(2, "0")}{" "}
                          {MONTHS[due.getMonth()]} · Due{" "}
                          {due.toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                          })}
                        </Typography>
                      </Box>

                      <Typography
                        sx={{
                          fontSize: 12,
                          fontWeight: 600,
                          fontVariantNumeric: "tabular-nums",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {formatCurrency(bill.amount)}
                      </Typography>
                    </Box>
                  </Box>
                );
              })}
            </Box>

            {billList.length > INITIAL_VISIBLE && (
              <ShowToggle
                expanded={expandedBills}
                count={billList.length}
                onClick={toggleBills}
                disabled={loadingMore === "bills"}
              />
            )}
          </>
        )}

        <SectionLink to="/private/bills">Manage bills</SectionLink>
      </BlockCard>

      {/* ── Purchases, as a receipt on a dotted side rail ── */}
      <BlockCard tint="#6366f1">
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="flex-start"
          spacing={2}
        >
          <Box sx={{ minWidth: 0 }}>
            <Stack direction="row" alignItems="center" spacing={0.85}>
              <IconBadge tint="#6366f1">
                <FiShoppingBag size={14} />
              </IconBadge>
              <Typography
                id="purchase-snapshot-heading"
                component="h2"
                sx={{ fontSize: 13, fontWeight: 600 }}
              >
                Purchases
              </Typography>
            </Stack>
            <Typography sx={{ fontSize: 11, color: "text.secondary", mt: 0.35 }}>
              {monthLabel}
            </Typography>
          </Box>

          {totals && totals.purchaseCount > 0 && (
            <Stack alignItems="flex-end" sx={{ flexShrink: 0 }}>
              <Typography
                sx={{
                  fontFamily: "var(--font-display)",
                  fontSize: "1.05rem",
                  fontWeight: 700,
                  letterSpacing: "-0.03em",
                  lineHeight: 1,
                  fontVariantNumeric: "tabular-nums",
                  whiteSpace: "nowrap",
                }}
              >
                {formatCurrency(totals.totalSpend)}
              </Typography>
              <Typography sx={{ fontSize: 10, color: "text.secondary", mt: 0.25 }}>
                {`${totals.purchaseCount} purchase${totals.purchaseCount === 1 ? "" : "s"} · ${totals.itemCount} item${totals.itemCount === 1 ? "" : "s"}`}
              </Typography>
            </Stack>
          )}
        </Stack>

        {purchasesLoading ? (
          <Stack spacing={1} sx={{ mt: 1.25 }}>
            <Skeleton height={36} width="55%" />
            <Skeleton height={16} width="78%" />
          </Stack>
        ) : !totals || totals.purchaseCount === 0 ? (
          <Typography
            sx={{
              mt: 1.25,
              px: 1.25,
              py: 1,
              borderRadius: "10px",
              border: "1px dashed",
              borderColor: "divider",
              fontSize: 11.5,
              color: "text.secondary",
            }}
          >
            No purchases recorded this month.
          </Typography>
        ) : (
          <>
            {topMerchant && (
              <Typography sx={{ mt: 0.75, fontSize: 11, color: "text.secondary" }}>
                Top store{" "}
                <Box component="span" sx={{ color: "text.primary", fontWeight: 600 }}>
                  {topMerchant.merchant}
                </Box>{" "}
                ({formatCurrency(topMerchant.spend)})
              </Typography>
            )}

            {purchaseList.length > 0 && (
              <>
                <Box
                  component="ol"
                  sx={{ listStyle: "none", m: 0, p: 0, mt: 0.75 }}
                >
                  {visiblePurchases.map((purchase, index) => {
                    const isLast = index === visiblePurchases.length - 1;
                    const date = new Date(purchase.purchaseDate);

                    return (
                      <Box
                        component="li"
                        key={purchase._id}
                        sx={{
                          display: "flex",
                          alignItems: "stretch",
                          gap: 1,
                          pb: isLast ? 0 : 0.35,
                        }}
                      >
                        <RailDot color="#6366f1" isLast={isLast} />

                        <Box
                          sx={{
                            flex: 1,
                            minWidth: 0,
                            display: "grid",
                            gridTemplateColumns: "minmax(0, 1fr) auto",
                            alignItems: "center",
                            columnGap: 1.5,
                            py: 0.45,
                            px: 1,
                            borderRadius: "8px",
                            transition: "background-color 140ms ease",
                            "&:hover": { bgcolor: "action.hover" },
                          }}
                        >
                          <Box sx={{ minWidth: 0 }}>
                            <Typography
                              sx={{ fontSize: 12, fontWeight: 600 }}
                              noWrap
                            >
                              {purchase.name}
                            </Typography>
                            <Typography
                              sx={{ fontSize: 10, color: "text.secondary" }}
                              noWrap
                            >
                              {[
                                purchase.merchant || "Store not recorded",
                                Number.isNaN(date.getTime())
                                  ? "—"
                                  : date.toLocaleDateString("en-IN", {
                                      day: "2-digit",
                                      month: "short",
                                    }),
                              ].join(" · ")}
                            </Typography>
                          </Box>

                          <Typography
                            sx={{
                              fontSize: 12,
                              fontWeight: 600,
                              fontVariantNumeric: "tabular-nums",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {formatCurrency(purchase.totalAmount)}
                          </Typography>
                        </Box>
                      </Box>
                    );
                  })}
                </Box>

                {purchaseList.length > INITIAL_VISIBLE && (
                  <ShowToggle
                    expanded={expandedPurchases}
                    count={purchaseList.length}
                    onClick={togglePurchases}
                    disabled={loadingMore === "purchases"}
                  />
                )}
              </>
            )}
          </>
        )}

        <SectionLink to="/private/purchases">Open purchase log</SectionLink>
      </BlockCard>
    </Box>
  );
};
