# Testing

## 1. Toolchain

| Piece | Configuration |
| --- | --- |
| Runner | Vitest 4 (`test` block inside `vite.config.js`) |
| Environment | `jsdom` |
| Globals | enabled (`describe`, `it`, `expect` without imports) |
| Setup file | `src/test/setup.js` |
| Pool | `forks` |
| Per-test timeout | 20 s (MUI dialogs and chart pages mount a large module graph) |

`setup.js` loads `@testing-library/jest-dom`, stubs `ResizeObserver`, replaces
`window.location.assign`/`replace` with spies (jsdom navigation throws) and stubs
`scrollIntoView`.

`src/test/test-utils.jsx` exports `renderWithProviders(ui)`, which wraps a component in
the real Redux `Provider`, and re-exports everything from Testing Library.

## 2. Commands

```bash
npm test                 # vitest --run (single pass)
npm run test:run         # same, explicit
npm run test:coverage    # V8 coverage, max 2 workers
npx vitest run src/test/Login.test.jsx        # one file
npx vitest run -t "shows the error"           # one test name
```

## 3. Suites

| File | Covers |
| --- | --- |
| `Login.test.jsx` | Form validation, submit flow, loading state, error message |
| `passwordReset.test.jsx` | Forgot/reset screens and the generic confirmation copy |
| `PrivateRoutes.test.jsx` | Session guard redirects |
| `axiosInstance.test.js` | Base-URL normalisation, headers, interceptors |
| `axiosRefresh.test.js` | Single-flight refresh, retry-once, session end |
| `httpPolicy.test.js` | Method/error policy helpers, idempotency keys |
| `requestCache.test.js` | Cache keys, coalescing, invalidation on writes |
| `uploadMultipart.test.js` | 4.5 MB proxy limit and the 413 fallback |
| `logout.test.js` | Single logout path and storage cleanup |
| `vercelApiProxy.test.js` | `api/[...path].js` header handling, cookies, 503/502 |
| `UserDashboard.test.jsx` | Fan-out requests, skeleton on first load, no duplicate fetches |
| `UserExpenses.test.jsx` | List, create, filters, empty state |
| `UserIncome.test.jsx` | Records, recurring tab, totals |
| `UserBudget.test.jsx` | Budget tabs, create/delete, AI planner |
| `UserPurchases.test.jsx` | Purchase list, summary, store connections |
| `UserFinancePages.test.jsx` | Shared behaviour across the finance pages |
| `FinancialIntelligencePage.test.jsx` | Intelligence overview and refresh |
| `financialIntelligenceApi.test.js` | Endpoint calls and `skipGlobalLoader` usage |
| `financialIntelligenceAdapter.test.js` | API → view-model mapping |
| `financialIntelligenceFormatting.test.js` | Currency/percent/date formatting |
| `systemlog.test.jsx` | Admin log table and filters |
| `importStatementUpload.test.jsx` | Import page upload, parse preview, confirm batches, vault prompts |
| `accountPicker.test.jsx` | Saved account picker and refresh after account changes |
| `importedStatements.test.jsx` | Imported rows list, filters and per-account totals |
| `gmailImport.test.jsx` | Gmail switch states, connect/disconnect, mail list and attachment import |
| `statementApi.test.js` | Statement endpoint calls and error messages |
| `splitGroups.test.jsx` | Group list, group detail, add expense and settle-up flows |
| `NotificationBell.test.jsx`, `notificationSlice.test.js` | Notification centre, unread count, mark-read, preferences |
| `notify.test.js` | Toast helper and error-to-message mapping |

There is no frontend test file for `Reports.jsx`; its preview and download were verified by
lint and production build, not by a component test.

## 4. Patterns used in the suites

- **Mock at the Axios instance**, not `fetch`: `vi.mock("../components/utils/axiosInstance")`
  and assert the calls, so the real interceptor chain is exercised where it matters and
  bypassed where it is not.
- **Render with providers** for anything reading Redux.
- **Wait on user-visible state**, not implementation details:
  `await screen.findByText(...)`, `queryAllByRole`, and `.MuiSkeleton-root` for loading
  placeholders.
- **Assert request shape** where the contract matters, e.g.
  `expect(get).toHaveBeenCalledWith("/ai/insights", { skipGlobalLoader: true })`.
- **No network**: every test stubs the client; a test that needs the backend belongs in
  the backend suite.

## 5. Conventions for new tests

1. Put the file in `src/test/`, named after the unit (`Component.test.jsx`,
   `helper.test.js`).
2. Prefer a real store (`renderWithProviders`) over a hand-built mock state.
3. Keep timing assertions off long timers; the 2 s network retry is tested with fake
   timers, not real waits.
4. If you add a slice or an Axios behaviour, add the companion test file listed above.
