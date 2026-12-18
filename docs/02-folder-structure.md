# Frontend Folder Structure

```
Expense-Manager-Frontend/
├── api/                     Vercel edge function (same-origin /api proxy)
├── public/                  Served as-is
├── src/                     Application source
├── index.html               Vite HTML entry (mounts #root)
├── vite.config.js           Dev proxy, vendor chunks, build-time BACKEND_URL check, Vitest config
├── vercel.json              SPA + /api rewrites
├── eslint.config.js         ESLint flat config
├── components.json          UI generator metadata
├── jsconfig.json            Editor path/JS settings
├── Dockerfile               Static build served by the container
└── package.json             Scripts and dependencies
```

## `api/`

| File | Responsibility |
| --- | --- |
| `[...path].js` | Edge function that forwards `/api/*` to `BACKEND_URL` and streams the response back. Preserves `set-cookie` as separate headers, strips hop-by-hop headers, adds `x-forwarded-host` / `x-forwarded-proto`, returns 503 when `BACKEND_URL` is missing and 502 when the upstream is unreachable. Image uploads larger than 4.5 MB bypass it and go straight to the backend. |

## `src/`

### Entry and shell

| File | Responsibility |
| --- | --- |
| `main.jsx` | Provider tree (`BrowserRouter` → Redux → `AuthProvider` → `ThemeProvider`), store injection into Axios, sonner `AppToaster` |
| `App.jsx` | Route table, lazy page imports, body-class effect, skeleton fallbacks |
| `App.css`, `index.css` | Global CSS, CSS custom properties, Tailwind layers |
| `Login.jsx`, `Signup.jsx`, `ForgotPassword.jsx`, `ResetPassword.jsx` | Public auth screens (lazy chunks) |

### `context/`

| File | Responsibility |
| --- | --- |
| `AuthContext.jsx` | `useAuth()` facade over `state.auth`; exposes `user`, `token`, `logout`, `updateUser`, `loading: false` |
| `ThemeContext.jsx` | MUI theme, light/dark toggle, CSS variable wiring, `MuiSkeleton` defaults |

### `store/`

| File | Responsibility |
| --- | --- |
| `store.js` | `configureStore` with all reducers; JSDoc `RootState` / `AppDispatch` typedefs |
| `hooks.js` | Typed `useAppDispatch` / `useAppSelector` |
| `slices/authSlice.js` | Session: `loginSuccess`, `updateToken`, `updateUser`, `logout`, `logoutSession` thunk, granular selectors |
| `slices/expensesSlice.js` | Expense list + totals used by dashboard and expense pages |
| `slices/incomeSlice.js` | Income list + totals |
| `slices/budgetSlice.js` | Budgets and their status |
| `slices/transactionSlice.js` | Unified transaction ledger |
| `slices/categorySlice.js` | Category catalogue (shared by forms and admin) |
| `slices/userSlice.js` | Profile and user-admin data |
| `slices/logSlice.js` | System log (admin) |
| `slices/adminReportSlice.js` | Admin dashboard aggregates |
| `slices/demoSlice.js` | Demo workspace seeding |
| `slices/uiSlice.js` | In-flight request counter driving auth-button state |

### `components/`

#### `components/common/`

| File | Responsibility |
| --- | --- |
| `Content.jsx` | Landing page composition |
| `Navbar.jsx`, `Footer.jsx` | Public chrome |
| `Loaders.jsx` | `LoadingSpinner` for buttons and single cards |
| `Skeletons.jsx` | `PageSkeleton`, `AuthSkeleton`, `TableSkeleton` |
| `AppToaster.jsx` | Single sonner toast host |
| `NotificationBell.jsx`, `NotificationRow.jsx`, `notificationMeta.js` | Notification centre bell, row rendering and category/priority metadata |

#### `components/layouts/`

`Layouts.jsx` — `PrivateRoutes` (session guard) and `PublicLayout` (navbar + animated outlet).

#### `components/user/`

| Area | Files |
| --- | --- |
| Dashboard | `UserDashboard.jsx` + `dashboard/` — `DashboardHeader`, `LedgerStatement`, `MoneyFlow`, `MetricSummaryCards`, `AnalyticsCharts`, `InsightCards`, `InsightsPanel`, `InsightsHistoryCard`, `RecentPurchases`, `RecurringOperationsCard`, `QuickActions`, `WorkspaceIndex`, `AssistantChatCard`, `FloatingAssistantButton`, `AICard`, `WelcomeNotice`, `DashboardSkeleton` |
| Expenses | `expense/UserExpenses.jsx` + `expense/` — `AddExpenseDialog`, `ExpenseHeader`, `ExpenseStatCards`, `ExpenseRecordsTab`, `ExpenseAnalyticsTab`, `RecentExpensesPanel`, `expenseConfig`, `expenseUi` |
| Income | `income/UserIncome.jsx` + `income/` — `AddIncomeDialog`, `IncomeHeader`, `SummaryTab`, `RecordsTab`, `RecurringTab`, `AnalyticsTab`, `incomeConfig`, `incomeUi` |
| Budgets | `budget/UserBudget.jsx` + `budget/` — `BudgetHeader`, `BudgetStatCards`, `OverviewTab`, `ManageTab`, `AnalyticsTab`, `AIPlannerTab`, `AddBudgetDialog`, `ConfirmDeleteDialog`, `budgetConfig`, `budgetUi` |
| Transactions | `Transaction.jsx` (ledger table, filters, row skeleton) |
| Import Statement | `bank-statements/ImportStatement.jsx` — `UploadCard`, `GmailImportCard`, `PreviewTable`, `AccountPicker`, `ImportedStatements`, `statementApi`, `bankAccountsApi`, `gmailImportApi` |
| Split & Groups | `split-groups/SplitGroupsPage.jsx` — `GroupDetail`, `AddSplitExpenseDialog`, `SettleUpDialog`, `splitGroupApi` |
| Recurring | `RecurringTransactions.jsx` |
| Bills | `Bills.jsx` |
| Reports | `Reports.jsx` (analysed preview with charts and risk, then PDF download) |
| Assistant | `AIAssistantPage.jsx` |
| Shared chrome | `PageIntro.jsx` (screen-reader heading + right-aligned actions strip; the top bar shows the page name and hint) |
| Forecast | `FinancialForecast.jsx` |
| Investments | `investments/InvestmentPortfolio.jsx`, `investmentsApi.js` |
| Purchases | `purchase/UserPurchases.jsx`, `StoreConnections.jsx`, `PurchaseDialog.jsx`, `PurchaseDetailDialog.jsx`, `PurchaseSummary.jsx`, `purchasesApi.js`, `purchaseCsv.js`, `storeCatalog.js` |
| Purchase intelligence | `PurchaseIntelligence.jsx` (watchlist and affordability analysis) |
| Financial intelligence | `FinancialIntelligencePage.jsx`, `FinancialIntelligenceComponents.jsx` |
| Settings | `UserSettings.jsx` (profile, notifications, purchase preferences, password) |
| Shell | `UserDashboardLayout.jsx` |

#### `components/admin/`

`AdminDashboard.jsx`, `AdminDashboardLayout.jsx`, `AdminSidebar.jsx`, `AccessControl.jsx`,
`ManageCategories.jsx`, `ManageUsers.jsx`, `ReportAdmins.jsx`, `SystemLog.jsx`,
`UserDetails.jsx`, `HealthPings.jsx` (recent `/health` pings from `/ops/pings`).

#### `components/utils/`

| File | Responsibility |
| --- | --- |
| `axiosInstance.js` | Axios instance, response cache adapter, auth/refresh/retry interceptors, `uploadMultipart` |
| `httpPolicy.js` | Method/error policy helpers and the idempotency-key generator |
| `requestCache.js` | Per-user short-lived read cache with in-flight coalescing |
| `session.js` | Legacy storage cleanup, single redirect guard, `redirectToLogin` |
| `logout.js` | One logout path used by the layouts |
| `financialIntelligenceApi.js` | Intelli endpoints with `skipGlobalLoader` |
| `financialIntelligenceAdapter.js` | Maps API payloads to view models |
| `financialIntelligenceFormatting.js` | Currency/percentage/date formatting for insights |
| `requestCache.js` | Short-lived per-user read cache with in-flight coalescing |

#### `components/user/dashboard/` extras

`FeatureArt.jsx` holds small dashboard illustrations and `dashboardExtrasCache.js` caches
extra dashboard reads so remounts do not refetch.

#### `components/landing/`

Landing sections: `Hero`, `LandingBackdrop`, `CapabilityStrip`, `FeatureSections`,
`HowItWorks`, `Modules`, `ProductTour`, `StackSection`, `Notes`, `QuickLinks`,
`SectionHeader`, `Reveal`, `Start`.

### `assets/`

`brand/fintrack-mark.svg`, `illustrations/*.svg` (bills, empty states, watchlist,
report preview), `webfonts/*` (Font Awesome families).

### `test/`

Vitest suites (22 files) plus `setup.js` (jest-dom + browser API stubs) and
`test-utils.jsx` (render helper). See [06-testing.md](06-testing.md).

## Naming and placement rules

- A page lives next to its own sub-components in a feature folder (`Budget/budget/`).
  Shared primitives go to `components/common/`.
- Only cross-page data goes into Redux; everything else is local state.
- `*Config.js` files hold static option lists and tab metadata, not components.
- `*Ui.jsx` files hold small presentational helpers reused inside one feature.
