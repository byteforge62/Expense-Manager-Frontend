import { Route, Routes, useLocation } from "react-router-dom";
import { lazy, Suspense, useEffect } from "react";

import "./App.css";
import "./index.css";

import { AuthSkeleton } from "./components/common/Skeletons";
import { Content } from "./components/common/Content";
import { PrivateRoutes, PublicLayout } from "./components/layouts/Layouts";
import { UserDashboardLayout } from "./components/user/UserDashboardLayout";
import { AdminDashboardLayout } from "./components/admin/AdminDashboardLayout";

// App shell loads eagerly; every page below is its own lazy chunk.
const lazyNamed = (loader, exportName) =>
  lazy(() => loader().then((module) => ({ default: module[exportName] })));

const Login = lazyNamed(() => import("./Login"), "Login");
const Signup = lazyNamed(() => import("./Signup"), "Signup");
const ForgotPassword = lazyNamed(() => import("./ForgotPassword"), "ForgotPassword");
const ResetPassword = lazyNamed(() => import("./ResetPassword"), "ResetPassword");

const UserDashboard = lazyNamed(
  () => import("./components/user/UserDashboard"),
  "UserDashboard",
);
const FinancialIntelligencePage = lazy(
  () => import("./components/user/FinancialIntelligencePage"),
);
const AIAssistantPage = lazyNamed(
  () => import("./components/user/AIAssistantPage"),
  "AIAssistantPage",
);
const FinancialForecast = lazyNamed(
  () => import("./components/user/FinancialForecast"),
  "FinancialForecast",
);
const UserPurchases = lazyNamed(
  () => import("./components/user/purchase/UserPurchases"),
  "UserPurchases",
);
const Bills = lazyNamed(
  () => import("./components/user/Bills"),
  "Bills",
);
const UserExpenses = lazyNamed(
  () => import("./components/user/expense/UserExpenses"),
  "UserExpenses",
);
const UserBudget = lazyNamed(
  () => import("./components/user/budget/UserBudget"),
  "UserBudget",
);
const UserIncome = lazyNamed(
  () => import("./components/user/income/UserIncome"),
  "UserIncome",
);
const RecurringTransactions = lazyNamed(
  () => import("./components/user/RecurringTransactions"),
  "RecurringTransactions",
);
const Reports = lazyNamed(
  () => import("./components/user/Reports"),
  "Reports",
);
const Goals = lazyNamed(
  () => import("./components/user/goals/Goals"),
  "Goals",
);
const Transaction = lazyNamed(
  () => import("./components/user/Transaction"),
  "Transaction",
);
const UserSettings = lazyNamed(
  () => import("./components/user/UserSettings"),
  "UserSettings",
);
const InvestmentPortfolio = lazyNamed(
  () => import("./components/user/investments/InvestmentPortfolio"),
  "InvestmentPortfolio",
);
const ImportStatement = lazyNamed(
  () => import("./components/user/bank-statements/ImportStatement"),
  "ImportStatement",
);
const SplitGroupsPage = lazyNamed(
  () => import("./components/user/split-groups/SplitGroupsPage"),
  "SplitGroupsPage",
);

const AdminDashboard = lazyNamed(
  () => import("./components/admin/AdminDashboard"),
  "AdminDashboard",
);
const AccessControl = lazyNamed(
  () => import("./components/admin/AccessControl"),
  "AccessControl",
);
const ManageCategories = lazyNamed(
  () => import("./components/admin/ManageCategories"),
  "ManageCategories",
);
const ManageUsers = lazyNamed(
  () => import("./components/admin/ManageUsers"),
  "ManageUsers",
);
const ReportAdmins = lazyNamed(
  () => import("./components/admin/ReportAdmins"),
  "ReportAdmins",
);
const SystemLog = lazyNamed(
  () => import("./components/admin/SystemLog"),
  "SystemLog",
);
const HealthPings = lazyNamed(
  () => import("./components/admin/HealthPings"),
  "HealthPings",
);
const UserDetails = lazyNamed(
  () => import("./components/admin/UserDetails"),
  "UserDetails",
);

function App() {
  const location = useLocation();

  // Keeps the page background styles in sync with the current section.
  useEffect(() => {
    const path = location.pathname;

    if (path === "/login" || path === "/signup") {
      document.body.className = "auth-page";
    } else if (path.startsWith("/admin")) {
      document.body.className = "admin-layout";
    } else if (path.startsWith("/private")) {
      document.body.className = "user-layout";
    } else {
      document.body.className = "public-layout";
    }
  }, [location.pathname]);

  // No Suspense boundary here: each layout owns one around its <Outlet />,
  // so a lazy page never replaces the sidebar and header with a skeleton.
  return (
      <Routes>
        {/* Public */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Content />} />
          <Route
            path="/login"
            element={
              <Suspense fallback={<AuthSkeleton />}>
                <Login />
              </Suspense>
            }
          />
          <Route
            path="/signup"
            element={
              <Suspense fallback={<AuthSkeleton />}>
                <Signup />
              </Suspense>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <Suspense fallback={<AuthSkeleton />}>
                <ForgotPassword />
              </Suspense>
            }
          />
          <Route
            path="/reset-password/:token"
            element={
              <Suspense fallback={<AuthSkeleton />}>
                <ResetPassword />
              </Suspense>
            }
          />
        </Route>

        {/* Signed-in user */}
        <Route element={<PrivateRoutes />}>
          <Route path="/private" element={<UserDashboardLayout />}>
            <Route path="expenses" element={<UserExpenses />} />
            <Route path="budget" element={<UserBudget />} />
            <Route path="income" element={<UserIncome />} />
            <Route path="recurring" element={<RecurringTransactions />} />
            <Route path="reports" element={<Reports />} />
            <Route path="goals" element={<Goals />} />
            <Route path="transactions" element={<Transaction />} />
            <Route path="import" element={<ImportStatement />} />
            <Route path="split-groups" element={<SplitGroupsPage />} />
            <Route path="forecast" element={<FinancialForecast />} />
            <Route path="purchases" element={<UserPurchases />} />
            <Route path="bills" element={<Bills />} />
            <Route path="investments" element={<InvestmentPortfolio />} />
            <Route path="userdashboard" element={<UserDashboard />} />
            <Route path="settings" element={<UserSettings />} />
            <Route
              path="financial-intelligence"
              element={<FinancialIntelligencePage />}
            />
            <Route path="assistant" element={<AIAssistantPage />} />
            <Route path="account/:userId" element={<UserSettings />} />
          </Route>
        </Route>

        {/* Admin */}
        <Route element={<PrivateRoutes />}>
          <Route path="/admin" element={<AdminDashboardLayout />}>
            <Route path="admindashboard" element={<AdminDashboard />} />
            <Route path="accesscontrol" element={<AccessControl />} />
            <Route path="managecategories" element={<ManageCategories />} />
            <Route path="manageusers" element={<ManageUsers />} />
            <Route path="reportadmins" element={<ReportAdmins />} />
            <Route path="systemlogs" element={<SystemLog />} />
            <Route path="healthpings" element={<HealthPings />} />
            <Route path="user/:userId" element={<UserDetails />} />
            <Route path="account/:userId" element={<UserSettings />} />
          </Route>
        </Route>
      </Routes>
  );
}

export default App;
