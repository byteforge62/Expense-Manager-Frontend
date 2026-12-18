# Features

A page-by-page reference. Each entry names the component, its parts and the backend area
it talks to. Route paths are the browser URLs; API paths are relative to `/api`.

## Public area

| Page | Component | Behaviour |
| --- | --- | --- |
| `/` | `Common/Content.jsx` + `landing/*` | Marketing page: hero, capability strip, feature sections, how-it-works, module grid, product tour, stack section, notes and a closing CTA. Scroll reveals are handled by `landing/Reveal.jsx`. |
| `/login` | `Login.jsx` | Email/password form via `react-hook-form`; dispatches `loginSuccess`; disables the submit button with `selectIsLoading`. |
| `/signup` | `Signup.jsx` | Account creation, then the same session bootstrap as login. |
| `/forgot-password` | `ForgotPassword.jsx` | Sends a reset request. The confirmation text is identical whether or not the address exists. In development the API may return a one-time `devResetUrl`, which is shown as a fallback button. |
| `/reset-password/:token` | `ResetPassword.jsx` | Sets a new password with the token from the URL. |

Auth endpoints: `POST /user`, `/user/login`, `/user/refresh-token`, `/user/logout`,
`/user/forgotpassword`, `/user/resetpassword`.

## Private area (user)

All routes below render inside `UserDashboardLayout` and require a session.

### Overview — `/private/userdashboard`

`UserDashboard.jsx` is the fan-in point. It loads budget status, income and expenses from
Redux and then fetches insights, forecast, savings, health, risk, history and planning
with `skipGlobalLoader` so a single card failure never blanks the page. The shortcut grid
is a bento mosaic, and a floating assistant button opens the assistant.

| Part | Purpose |
| --- | --- |
| `DashboardHeader` | Greeting, month context, quick actions |
| `LedgerStatement` | Month-to-date income vs spending |
| `MoneyFlow` | Bills and purchases contribution with their own skeletons |
| `MetricSummaryCards` | Four headline numbers |
| `AnalyticsCharts` | Category/trend charts |
| `InsightCards` | AI-derived cards with per-card loading states |
| `InsightsPanel` / `InsightsHistoryCard` | Current insight and its history |
| `RecentPurchases` | Latest imported/manual purchases |
| `RecurringOperationsCard` | Next recurring occurrences |
| `WorkspaceIndex` | Bento shortcut grid to workspace pages |
| `AssistantChatCard` / `FloatingAssistantButton` | Ask the assistant (`POST /ai/ask`) and open `/private/assistant` |
| `AICard` | Shared shell with refresh action |
| `WelcomeNotice` | First-login guidance |
| `DashboardSkeleton` | Full-page placeholder while initial data arrives |

### Expenses — `/private/expenses`

`expense/UserExpenses.jsx` with tabs: records, analytics, quick add.

- `AddExpenseDialog` — amount, category, date, description (`POST /expense`).
- `ExpenseRecordsTab` — paginated list from `GET /expenses/me`, edit and delete.
- `ExpenseAnalyticsTab` — breakdown by category and month.
- `ExpenseStatCards`, `RecentExpensesPanel`, `ExpenseHeader` — summary chrome.
- `expenseConfig.js` / `expenseUi.jsx` — static options and shared presentational bits.

### Income — `/private/income`

`income/UserIncome.jsx` with summary, records, recurring and analytics tabs.

- `AddIncomeDialog` — `POST /income`.
- `RecordsTab` — `GET /incomes/me`, delete by id.
- `RecurringTab` — recurring income schedules rendered from the recurring endpoints.
- `AnalyticsTab`, `SummaryTab`, `IncomeHeader`, `IncomeStatCards` equivalents.

### Transactions — `/private/transactions`

`Transaction.jsx` shows the unified ledger (income + expenses) with filters and a row
skeleton while loading. It uses the `transaction` slice and `GET /transactions/me`.

### Recurring — `/private/recurring`

`RecurringTransactions.jsx` manages schedules: create (`POST /recurring`), list
(`GET /recurring/me`), edit (`PUT /recurring/:id`), delete, toggle
(`PATCH /recurring/toggle/:id`) and the upcoming list (`GET /recurring/upcoming`). The page
was rebuilt in the app theme with summary tiles and charts; its form stacks on phones.

### Import Statement — `/private/import`

`bank-statements/ImportStatement.jsx` arranges statement import into three steps:

| Part | Purpose |
| --- | --- |
| `UploadCard` | Upload a CSV/PDF statement (≤ 5 MB), enter password/profile, parse (`POST /bank-statements/parse`) |
| `GmailImportCard` | Connect Gmail read-only, list statement mails and import an attachment (`/mail-import/gmail/*`); shows connected, not-linked and could-not-check states |
| `AccountPicker` | Choose or add a saved bank account (`/bank-accounts`) |
| `PreviewTable` | Review parsed rows and totals before confirm |
| `ImportedStatements` | Saved imported rows with filters (account, type, dates, search), per-account totals, and per-row/all-rows account assignment |
| `statementApi.js`, `bankAccountsApi.js`, `gmailImportApi.js` | Endpoint wrappers and plain error messages |

Confirming writes the selected rows into expenses/income through the normal services and
refreshes the expense, income and category slices. Imported marks are written with the rows
when the rows came from Gmail.

### Split & Groups — `/private/split-groups`

`split-groups/SplitGroupsPage.jsx` lists the user's groups and creates or joins one with an
invite code. `GroupDetail.jsx` shows members, shared expenses, balances and suggested
settle-up payments; `AddSplitExpenseDialog.jsx` splits an expense equally, by exact amounts
or by percentages; `SettleUpDialog.jsx` records a payment (`POST /split-groups/:groupId/settle`).
The payer can mirror their own share into personal expenses.

### Budgets — `/private/budget`

`budget/UserBudget.jsx` with overview, manage, analytics and AI-planner tabs.

- `AddBudgetDialog` / `ConfirmDeleteDialog` — create and delete (`POST /budget`,
  `DELETE /budget/:id`).
- `ManageTab` — list and edit budgets (`GET /budgets/me`).
- `OverviewTab`, `BudgetStatCards` — spend against limit (`GET /budgets/utilization`).
- `AnalyticsTab` — historical comparison.
- `AIPlannerTab` — suggested plan (`GET /ai/budget-plan`).

### Bills — `/private/bills`

`Bills.jsx` lists bills (`GET /bills/me`), creates them, and settles a bill
(`PATCH /bill/:id/settle`), which records the matching expense.

### Reports — `/private/reports`

`Reports.jsx` shows a server-analysed report before download. “Preview report” calls
`GET /reports/me/preview` and renders totals, health score and risk, monthly cash-flow bars,
balance trend, category and income-source bars, budget bars, obligations, anomalies, next
steps, tips, the latest 50 records and a confidence note. “Download PDF” inside the preview
calls `GET /reports/me` as a blob and saves the file; errors are parsed from the blob and
shown as a plain message. Timers and object URLs are cleaned up on unmount.

### Assistant — `/private/assistant`

`AIAssistantPage.jsx` is the full-page assistant chat; the dashboard card and the floating
button link to it.

### Forecast — `/private/forecast`

`FinancialForecast.jsx` posts parameters to `/financial-forecast` and renders projected
balances and the assumptions behind them.

### Investments — `/private/investments`

`investments/InvestmentPortfolio.jsx` + `investmentsApi.js`.

- Portfolio valuation (`GET /investments`).
- Market overview, asset search and quotes (`/investments/market/*`, rate-limited).
- Holdings create/update/delete and per-holding transactions.
- Goal planner (`POST /investments/plan`).
- Skeleton rows while the portfolio or a holding ledger loads.

### Purchases — `/private/purchases`

`purchase/UserPurchases.jsx` combines manual purchases and store imports.

| Part | Purpose |
| --- | --- |
| `PurchaseDialog` | Manual purchase entry and edit |
| `PurchaseDetailDialog` | Line items and receipt image |
| `PurchaseSummary` | Analytics summary (`GET /purchases/summary`) |
| `StoreConnections` | Link a store, trigger import/fetch (`/store-connections`) |
| `purchasesApi.js` | Purchase endpoints, CSV import, image upload |
| `purchaseCsv.js` | CSV parsing/validation before upload |
| `storeCatalog.js` | Supported store metadata shared with the connection dialog |

Signed image links are served by `GET /purchases/images/:file`; the client never
constructs image URLs itself.

### Purchase intelligence — `/private/purchases` (watchlist panel)

`PurchaseIntelligence.jsx` tracks products (`/purchase-intelligence`), resolves a product
URL, and asks for an affordability analysis (`POST /purchase-intelligence/:id/analyze`).

### Financial intelligence — `/private/financial-intelligence`

`FinancialIntelligencePage.jsx` renders the overview from
`GET /financial-intelligence/overview`: health score, metrics, anomalies, behavioural
patterns and recommendations. `FinancialIntelligenceComponents.jsx` holds the section
components; the adapter and formatting helpers live in `components/utils/`.

### Settings — `/private/settings` and `/private/account/:userId`

`UserSettings.jsx` covers profile (name, email, bio), profile picture upload
(`POST /user/upload-profile/:id`), notification preferences
(`GET/PUT /notifications/preferences`), purchase preferences
(`GET/PUT /purchases/preferences`) and password change (`PUT /user/:id/password`).
Admins can open the same page for another account through `/admin/account/:userId`.

## Admin area

Routes under `/admin` render inside `AdminDashboardLayout` with `AdminSidebar`.

| Page | Component | Purpose |
| --- | --- | --- |
| `/admin/admindashboard` | `AdminDashboard.jsx` | Platform totals, category distribution, most active user (`GET /adminreport`) |
| `/admin/accesscontrol` | `AccessControl.jsx` | Role/access overview |
| `/admin/manageusers` | `ManageUsers.jsx` | User list, activation state (`GET /users`, `DELETE /user/:id`) |
| `/admin/user/:userId` | `UserDetails.jsx` | Single user record and activity |
| `/admin/managecategories` | `ManageCategories.jsx` | Create/update/delete categories (`/categories`, `/category/:id`) |
| `/admin/reportadmins` | `ReportAdmins.jsx` | Admin report view |
| `/admin/systemlogs` | `SystemLog.jsx` | `GET /logs` with the `log` slice |
| `/admin/healthpings` | `HealthPings.jsx` | `GET /ops/pings` (recent `/health` pings) |
| `/admin/account/:userId` | `UserSettings.jsx` | Account settings for any user |

All admin endpoints are guarded server-side by `requireRole("Admin")`; the client does
not treat the layout as a security boundary.

## Cross-page behaviours

- **Notifications** — in-app notification list, unread count, mark-read and preferences
  are consumed through `/notifications`; live updates arrive over the SSE stream.
- **Demo workspace** — `demoSlice` seeds sample data through `POST /demo/seed`, used in
  development builds.
- **Theme** — the toggle in the user rail and admin bar persists light/dark across pages.
- **Toasts** — one `sonner` host (`AppToaster`) driven by `src/utils/notify.js`, which maps API errors to friendly messages with recovery actions.
- **Notification centre** — bell popover with unread badge, filters, grouped alerts and deep links; live over SSE with a 60s polling fallback.
