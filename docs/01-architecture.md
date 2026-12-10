# Frontend Architecture

## 1. Boot sequence

`index.html` mounts `#root`; `src/main.jsx` builds the provider tree and renders the app.

```jsx
injectStore(store);                       // Axios can dispatch without React
createRoot(#root).render(
  <BrowserRouter>
    <Provider store={store}>
      <AuthProvider>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </AuthProvider>
    </Provider>
    <Toaster richColors position="top-right" />
  </BrowserRouter>
);
```

| Layer | Responsibility |
| --- | --- |
| `BrowserRouter` | History-based routing for the SPA |
| Redux `Provider` | Session, financial slices, admin slices, UI flags |
| `AuthProvider` | Compatibility facade over `state.auth` for `useAuth()` consumers |
| `ThemeProvider` | MUI theme, light/dark mode, CSS custom properties |
| `Toaster` (sonner) | App-wide toast host |

`injectStore` runs before the first render so the Axios request interceptor can read
the token and dispatch loading actions from outside the React tree.

## 2. Application shell and routing

`src/App.jsx` declares the route table and nothing else. It also sets a body class per
section (`auth-page`, `admin-layout`, `user-layout`, `public-layout`) so page-level
background styling stays in CSS rather than in component props.

```
/                                  landing page (Content)
/login /signup                     auth pages        (AuthSkeleton fallback)
/forgot-password
/reset-password/:token

/private                           UserDashboardLayout
  ├── userdashboard                UserDashboard
  ├── expenses                     UserExpenses
  ├── income                       UserIncome
  ├── transactions                 Transaction
  ├── recurring                    RecurringTransactions
  ├── budget                       UserBudget
  ├── bills                        Bills
  ├── forecast                     FinancialForecast
  ├── investments                  InvestmentPortfolio
  ├── purchases                    UserPurchases
  ├── financial-intelligence       FinancialIntelligencePage
  ├── reports                      Reports
  ├── settings                     UserSettings
  └── account/:userId              UserSettings

/admin                             AdminDashboardLayout
  ├── admindashboard               AdminDashboard
  ├── accesscontrol                AccessControl
  ├── managecategories             ManageCategories
  ├── manageusers                  ManageUsers
  ├── reportadmins                 ReportAdmins
  ├── systemlogs                   SystemLog
  ├── user/:userId                 UserDetails
  └── account/:userId              UserSettings
```

`PrivateRoutes` guards both private trees: it reads `state.auth.user` and redirects to
`/login` when there is no session. There is no separate admin role guard in the router —
the admin routes use the admin layout, and the API enforces `role: "Admin"` on every
admin endpoint.

### Layouts

| Layout | Purpose |
| --- | --- |
| `PublicLayout` (`components/layouts/Layouts.jsx`) | Navbar + animated outlet for landing and auth pages |
| `UserDashboardLayout` | Persistent 244 px rail (permanent ≥ `md`, drawer below), sticky app bar, account card, theme toggle, sign-out |
| `AdminDashboardLayout` + `AdminSidebar` | Admin console shell with its own navigation |

## 3. Lazy loading

Every page is a separate chunk. `App.jsx` defines two helpers:

```jsx
const lazyNamed = (loader, exportName) =>
  lazy(() => loader().then((m) => ({ default: m[exportName] })));
```

- Named-export pages use `lazyNamed`, default exports use `lazy()`.
- The root `<Suspense fallback={<PageSkeleton />}>` covers all routes.
- The four auth routes add a nested `<Suspense fallback={<AuthSkeleton />}>` so a slow
  login chunk shows a centered card, not a dashboard-shaped skeleton.
- Layouts are imported eagerly: they are needed by every child route, and making them
  lazy would add a second request waterfall before a page can render.

`vite.config.js` splits vendor code into stable chunks (`react-vendor`, `ui-vendor`,
`chart-vendor`, `router-vendor`, `state-vendor`, `icon-vendor`) so an app-only change
does not invalidate the whole vendor cache.

## 4. Loading model

Three complementary mechanisms, none of which block the page:

| Mechanism | Where | Use |
| --- | --- | --- |
| Route skeletons | `components/common/Skeletons.jsx` | Chunk download / first paint of a page |
| Component skeletons | MUI `Skeleton` in dashboard, purchases, investments, transaction list | Data arriving for a card or table |
| Local spinner | `components/common/Loaders.jsx` (`LoadingSpinner`) | Buttons, badges, single inline actions |

The global overlay (`GlobalLoader`) was removed. `uiSlice` now only tracks an in-flight
counter used by the login and signup submit buttons.

## 5. State split

| Kind of state | Owner | Example |
| --- | --- | --- |
| Session | Redux `auth` slice | user, role, access token |
| Shared finance data | Redux financial slices | expenses, income, budgets, transactions |
| Admin data | Redux admin slices | users, logs, admin report |
| Server reads | Axios response cache (5–10 s) | dashboard fan-out requests |
| Page UI state | Local `useState` | dialogs, filters, active tab, selected row |
| Theme | `ThemeContext` | light/dark, MUI palette |

Details in [03-state-and-data.md](03-state-and-data.md).

## 6. Theming

`src/context/ThemeContext.jsx` owns:

- the MUI theme (palette, typography, component defaults, `MuiSkeleton` styling);
- the `light`/`dark` mode toggle persisted across visits;
- CSS custom properties (`--background`, `--sidebar`, `--text-muted`, …) consumed by
  Tailwind classes and plain CSS;
- the display font (Instrument Sans via `@fontsource`).

Components use semantic tokens (`color: "text.secondary"`, `bgcolor: "background.paper"`)
so both modes work without per-component branching.

## 7. Data flow

```mermaid
flowchart LR
  Page -->|dispatch thunk / axios call| Axios[axiosInstance]
  Axios --> Cache{response cache hit?}
  Cache -->|yes| Page
  Cache -->|no| Proxy[/api proxy/]
  Proxy --> API[Backend API]
  API --> Axios
  Axios -->|write succeeded| Invalidate[clear response cache]
  Axios --> Redux[Redux slices]
  Redux --> Page
```

## 8. Error surface

- HTTP errors surface as `error.response.data.message`; pages show an `Alert` or a
  toast and keep the previous data on screen.
- A `401` on a non-auth request triggers one shared token refresh and a single retry; if
  the refresh fails the session is cleared and the user is redirected to `/login`.
- Network/timeout failures retry once for safe methods only (see
  [03-state-and-data.md](03-state-and-data.md)).
- `/api/...` 404/500 responses always have the `{ success: false, message }` shape, so a
  generic handler can render them.
