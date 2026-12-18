// Route chunk prefetch.
//
// The sidebar calls this on hover and focus, so the lazy page module is
// already in memory when the click happens and the Suspense fallback never
// shows. Each loader is the same import the router uses.

const loaders = {
  "/private/userdashboard": () => import("../components/user/UserDashboard"),
  "/private/expenses": () => import("../components/user/expense/UserExpenses"),
  "/private/income": () => import("../components/user/income/UserIncome"),
  "/private/budget": () => import("../components/user/budget/UserBudget"),
  "/private/transactions": () => import("../components/user/Transaction"),
  "/private/import": () => import("../components/user/bank-statements/ImportStatement"),
  "/private/split-groups": () =>
    import("../components/user/split-groups/SplitGroupsPage"),
  "/private/recurring": () => import("../components/user/RecurringTransactions"),
  "/private/bills": () => import("../components/user/Bills"),
  "/private/forecast": () => import("../components/user/FinancialForecast"),
  "/private/investments": () => import("../components/user/investments/InvestmentPortfolio"),
  "/private/purchases": () => import("../components/user/purchase/UserPurchases"),
  "/private/financial-intelligence": () =>
    import("../components/user/FinancialIntelligencePage"),
  "/private/assistant": () => import("../components/user/AIAssistantPage"),
  "/private/reports": () => import("../components/user/Reports"),
  "/private/goals": () => import("../components/user/goals/Goals"),
  "/private/settings": () => import("../components/user/UserSettings"),
  "/admin/admindashboard": () => import("../components/admin/AdminDashboard"),
  "/admin/accesscontrol": () => import("../components/admin/AccessControl"),
  "/admin/managecategories": () => import("../components/admin/ManageCategories"),
  "/admin/manageusers": () => import("../components/admin/ManageUsers"),
  "/admin/reportadmins": () => import("../components/admin/ReportAdmins"),
  "/admin/systemlogs": () => import("../components/admin/SystemLog"),
  "/admin/healthpings": () => import("../components/admin/HealthPings"),
};

const started = new Set();

/** Starts the chunk download once per path. Never throws. */
export const prefetchRoute = (path) => {
  const loader = loaders[path];

  if (!loader || started.has(path)) {
    return;
  }

  started.add(path);

  try {
    Promise.resolve(loader()).catch(() => {
      // A failed prefetch is harmless: the router loads it again on click.
      started.delete(path);
    });
  } catch {
    started.delete(path);
  }
};
