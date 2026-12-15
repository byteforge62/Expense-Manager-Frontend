import { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useStore } from "react-redux";

import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { isFresh } from "../../store/freshness";

import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Skeleton from "@mui/material/Skeleton";

import axiosInstance from "../utils/axiosInstance";
import {
  fetchBudgets,
  selectAllBudgets,
  selectBudgetStatus,
} from "../../store/slices/budgetSlice";
import {
  fetchIncomes,
  selectAllIncomes,
  selectIncomeStatus,
} from "../../store/slices/incomeSlice";
import {
  fetchExpenses,
  selectAllExpenses,
  selectExpensesStatus,
} from "../../store/slices/expensesSlice";

import { DashboardSkeleton } from "./dashboard/DashboardSkeleton";
import { DashboardHeader } from "./dashboard/DashboardHeader";
import { WelcomeNotice } from "./dashboard/WelcomeNotice";
import { LedgerStatement } from "./dashboard/LedgerStatement";
import { InsightsPanel } from "./dashboard/InsightsPanel";
import { AssistantChatCard } from "./dashboard/AssistantChatCard";
import { AnalysisSheet } from "./dashboard/AnalyticsCharts";
import { RecurringOperationsCard } from "./dashboard/RecurringOperationsCard";
import { InsightsHistoryCard } from "./dashboard/InsightsHistoryCard";
import { WorkspaceIndex } from "./dashboard/WorkspaceIndex";
import { MoneyFlow } from "./dashboard/MoneyFlow";
import { RecentPurchases } from "./dashboard/RecentPurchases";

// The central nervous system of the application

// One panel language for the data bands. A wrapped section drops its own top
// rule, so the panel edge is the only line at the top.
const Band = ({ children, sx }) => (
  <Box
    sx={{
      border: 1,
      borderColor: "divider",
      borderRadius: "14px",
      bgcolor: "background.paper",
      p: { xs: 1.75, sm: 2 },
      "& > section": { borderTopWidth: 0, pt: 0 },
      ...sx,
    }}
  >
    {children}
  </Box>
);

export const UserDashboard = () => {
  const dispatch = useAppDispatch();
  // A primitive, not the whole user object: profile edits cannot re-render
  // the dashboard unless the id itself changes.
  const userId = useAppSelector((state) => state.auth.user?._id);
  const budget = useAppSelector(selectAllBudgets);
  const income = useAppSelector(selectAllIncomes);
  const expenses = useAppSelector(selectAllExpenses);

  const budgetLoading = useAppSelector(selectBudgetStatus) === "loading";
  const incomeLoading = useAppSelector(selectIncomeStatus) === "loading";
  const expensesLoading = useAppSelector(selectExpensesStatus) === "loading";
  const loadingDashboard = budgetLoading || incomeLoading || expensesLoading;
  const [expenseInsights, setExpenseInsights] = useState("");
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [forecast, setForecast] = useState("");
  const [loadingForecast, setLoadingForecast] = useState(false);
  const [upcomingRecurring, setUpcomingRecurring] = useState([]);
  const [savingOpportunities, setSavingOpportunities] = useState("");
  const [loadingSavings, setLoadingSavings] = useState(false);
  const [healthScore, setHealthScore] = useState("");
  const [loadingHealth, setLoadingHealth] = useState(false);
  const [riskData, setRiskData] = useState(null);
  const [loadingRisk, setLoadingRisk] = useState(false);
  const [allInsights, setAllInsights] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingCharts, setloadingCharts] = useState(true);
  const [loadingSecondary, setloadingSecondary] = useState(true);
  const [upcomingBills, setUpcomingBills] = useState([]);
  const [purchaseSummary, setPurchaseSummary] = useState(null);
  const [recentPurchases, setRecentPurchases] = useState([]);
  const [loadingPlanning, setLoadingPlanning] = useState(true);

  const fetchUpcomingRecurring = async () => {
    setloadingSecondary(true);
    try {
      const res = await axiosInstance.get("/recurring/upcoming");
      setUpcomingRecurring(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setloadingSecondary(false);
    }
  };

  // Pending bills, this month's purchase summary and the latest purchases
  const fetchPlanningSnapshot = async () => {
    setLoadingPlanning(true);
    const now = new Date();
    const dueBefore = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
      .toISOString()
      .slice(0, 10);

    const [billsResult, purchasesResult, recentPurchasesResult] =
      await Promise.allSettled([
      axiosInstance.get("/bills/me", {
        params: {
          status: "pending",
          dueBefore,
          sortBy: "dueDate",
          sortOrder: "asc",
          limit: 20,
        },
        skipGlobalLoader: true,
      }),
      axiosInstance.get("/purchases/summary", {
        params: { startDate: monthStart },
        skipGlobalLoader: true,
      }),
      axiosInstance.get("/purchases/me", {
        params: {
          sortBy: "purchaseDate",
          sortOrder: "desc",
          limit: 5,
        },
        skipGlobalLoader: true,
      }),
    ]);

    if (billsResult.status === "fulfilled") {
      const items = billsResult.value?.data?.data;
      setUpcomingBills(Array.isArray(items) ? items : []);
    }

    if (purchasesResult.status === "fulfilled") {
      setPurchaseSummary(purchasesResult.value?.data?.data ?? null);
    }

    if (recentPurchasesResult.status === "fulfilled") {
      const items = recentPurchasesResult.value?.data?.data;
      setRecentPurchases(Array.isArray(items) ? items : []);
    }

    setLoadingPlanning(false);
  };

  const fetchExpenseInsights = async () => {
    try {
      setLoadingInsights(true);
      const res = await axiosInstance.get("/ai/expense-insights", {
        skipGlobalLoader: true,
      });
      setExpenseInsights(res.data.data);
    } finally {
      setLoadingInsights(false);
    }
  };
  const fetchForecast = async () => {
    try {
      setLoadingForecast(true);
      const res = await axiosInstance.get("/ai/financial-forecast", {
        skipGlobalLoader: true,
      });
      setForecast(res.data.data);
    } finally {
      setLoadingForecast(false);
    }
  };
  const fetchSavingOpportunities = async () => {
    try {
      setLoadingSavings(true);
      const res = await axiosInstance.get(
        "/ai/saving-opportunities",
        { skipGlobalLoader: true },
      );
      setSavingOpportunities(res.data.data);
    } finally {
      setLoadingSavings(false);
    }
  };
  const fetchHealthScore = async () => {
    try {
      setLoadingHealth(true);
      const res = await axiosInstance.get("/ai/financial-health", {
        skipGlobalLoader: true,
      });
      setHealthScore(res.data.data);
    } finally {
      setLoadingHealth(false);
    }
  };
  const fetchRisk = async () => {
    try {
      setLoadingRisk(true);
      const res = await axiosInstance.get("/ai/spending-risk", {
        skipGlobalLoader: true,
      });
      setRiskData(res.data.data);
    } finally {
      setLoadingRisk(false);
    }
  };
  const fetchAllInsights = async () => {
    try {
      setLoadingHistory(true);
      const res = await axiosInstance.get("/ai/insights", {
        skipGlobalLoader: true,
      });
      setAllInsights(res.data.data);
    } finally {
      setLoadingHistory(false);
    }
  };

  const store = useStore();

  // Fresh rows are painted straight from the store; only a stale or
  // other-user slice is fetched again.
  useEffect(() => {
    if (!userId) return;

    const state = store.getState();
    const tasks = [];

    if (!isFresh(state.budget, { userId })) tasks.push(dispatch(fetchBudgets(userId)));
    if (!isFresh(state.income, { userId })) tasks.push(dispatch(fetchIncomes(userId)));
    if (!isFresh(state.expenses, { userId })) {
      tasks.push(dispatch(fetchExpenses({ userId })));
    }

    Promise.all(tasks).finally(() => setloadingCharts(false));
    fetchUpcomingRecurring();
    fetchPlanningSnapshot();
  }, [userId, dispatch, store]);

  const totalBudget = (budget || []).reduce((a, i) => a + i.amount, 0);
  const totalIncome = (income || []).reduce((a, i) => a + i.amount, 0);
  const totalExpenses = (expenses || []).reduce((a, e) => a + e.amount, 0);
  const netSavings = totalIncome - totalExpenses;
  const savingsRate =
    totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0;
  const hasActivity = income.length > 0 || expenses.length > 0;
  const hasFinancialData = hasActivity || budget.length > 0;
  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  // Purchases are measured against the income recorded in the same month.
  const monthIncome = useMemo(() => {
    const now = new Date();

    return (income || []).reduce((sum, item) => {
      const date = new Date(item.date);

      return !Number.isNaN(date.getTime()) &&
        date.getFullYear() === now.getFullYear() &&
        date.getMonth() === now.getMonth()
        ? sum + Number(item.amount || 0)
        : sum;
    }, 0);
  }, [income]);

  // Calculate 30-day trend

  const trendData = useMemo(() => {
    const last30Days = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      last30Days.push({
        date: d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
        fullDate: d.toISOString().split("T")[0],
        amount: 0,
      });
    }

    expenses.forEach((exp) => {
      const expDate = new Date(exp.date).toISOString().split("T")[0];
      const day = last30Days.find((d) => d.fullDate === expDate);
      if (day) {
        day.amount += exp.amount;
      }
    });

    return last30Days;
  }, [expenses]);

  // Calculate category breakdown
  const categoryData = useMemo(() => {
    const map = {};
    expenses.forEach((exp) => {
      const cat = exp.categoryID?.name || "Other";
      map[cat] = (map[cat] || 0) + exp.amount;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [expenses]);

  if (loadingDashboard) return <DashboardSkeleton />;

  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      sx={{ display: "flex", flexDirection: "column", gap: { xs: 1.75, md: 2 } }}
    >

      <WelcomeNotice
        onSeeded={() => {
          fetchUpcomingRecurring();
          fetchPlanningSnapshot();
        }}
      />

      <DashboardHeader />

      <LedgerStatement
        hasActivity={hasActivity}
        netSavings={netSavings}
        totalIncome={totalIncome}
        totalExpenses={totalExpenses}
        savingsRate={savingsRate}
        totalBudget={totalBudget}
        hasFinancialData={hasFinancialData}
        formatCurrency={formatCurrency}
      />

      <WorkspaceIndex />

      {loadingCharts ? (
        <Skeleton
          variant="rectangular"
          height={200}
          sx={{ borderRadius: "12px" }}
        />
      ) : (
        (totalIncome > 0 || totalExpenses > 0) && (
          <Band>
            <AnalysisSheet
              trendData={trendData}
              totalIncome={totalIncome}
              totalExpenses={totalExpenses}
              categoryData={categoryData}
            />
          </Band>
        )
      )}

      {/* A mosaic of uneven bands, so the page does not read as three equal
          columns of small cards. */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            lg: "repeat(12, minmax(0, 1fr))",
          },
          columnGap: { lg: 2.5 },
          rowGap: { xs: 2, md: 2.5 },
          alignItems: "start",
        }}
      >
        <Band sx={{ gridColumn: { lg: "span 5" }, minWidth: 0 }}>
          <Stack spacing={{ xs: 1.75, md: 2 }}>
            <MoneyFlow
              bills={upcomingBills}
              billsLoading={loadingPlanning}
              purchaseSummary={purchaseSummary}
              purchasesLoading={loadingPlanning}
              recentPurchases={recentPurchases}
              userId={userId}
              formatCurrency={formatCurrency}
              monthLabel={new Date().toLocaleDateString("en-IN", {
                month: "long",
                year: "numeric",
              })}
            />

            <RecurringOperationsCard
              items={upcomingRecurring}
              isLoading={loadingSecondary}
            />
          </Stack>
        </Band>

        <Band sx={{ gridColumn: { lg: "span 7" }, minWidth: 0 }}>
          <RecentPurchases
            purchases={recentPurchases}
            summary={purchaseSummary}
            monthIncome={monthIncome}
            isLoading={loadingPlanning}
            formatCurrency={formatCurrency}
          />
        </Band>

        <Band sx={{ gridColumn: { lg: "span 5" }, minWidth: 0 }}>
          <InsightsPanel
            riskData={riskData}
            loadingRisk={loadingRisk}
            fetchRisk={fetchRisk}
            healthScore={healthScore}
            loadingHealth={loadingHealth}
            fetchHealthScore={fetchHealthScore}
            expenseInsights={expenseInsights}
            loadingInsights={loadingInsights}
            fetchExpenseInsights={fetchExpenseInsights}
            forecast={forecast}
            loadingForecast={loadingForecast}
            fetchForecast={fetchForecast}
            savingOpportunities={savingOpportunities}
            loadingSavings={loadingSavings}
            fetchSavingOpportunities={fetchSavingOpportunities}
          />
        </Band>

        <Stack
          spacing={{ xs: 1.75, md: 2 }}
          sx={{ gridColumn: { lg: "span 7" }, minWidth: 0 }}
        >
          <Band>
            <InsightsHistoryCard
              insights={allInsights}
              isLoading={loadingHistory}
              onRefresh={fetchAllInsights}
            />
          </Band>

          <AssistantChatCard />
        </Stack>
      </Box>
    </Box>
  );
};
