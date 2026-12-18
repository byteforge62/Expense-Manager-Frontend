# State and Data Layer

## 1. Redux store

`src/store/store.js` registers twelve slices. Selectors are defined next to each slice
and read primitives, so a component re-renders only for the field it displays.

| Slice | Holds | Main consumers |
| --- | --- | --- |
| `auth` | `user`, `role`, `token`, `isAuthenticated` (hydrated from `localStorage`) | Router guard, layouts, Axios interceptor |
| `expenses` | Expense list, totals, request status | Dashboard, Expenses |
| `income` | Income list, totals, status | Dashboard, Income |
| `budget` | Budgets, utilisation, status | Dashboard, Budgets |
| `transaction` | Unified ledger, pagination cursor, status | Transactions |
| `category` | Category catalogue | Expense/income/budget forms, admin categories |
| `user` | Profile and user-admin data | Settings, ManageUsers, UserDetails |
| `log` | System log entries | SystemLog |
| `adminReport` | Admin aggregates | AdminDashboard, ReportAdmins |
| `notification` | Notification list, unread count, preferences | NotificationBell, Settings |
| `demo` | Demo workspace seeding state | Demo controls |
| `ui` | `loadingCount`, `isLoading` | Login and Signup submit buttons |

### Session persistence — `authSlice`

- Initial state is read from `localStorage` (`user`, `role`, `token`) so a refresh keeps
  the session; malformed or `"undefined"` values are ignored.
- `loginSuccess` stores the user, role and access token and resets the redirect guard.
- `updateToken` is called by the Axios refresh path; it also resets the guard.
- `updateUser` merges profile changes (for example `profilePic`) into the cached user.
- `logout` clears state and all three storage keys.
- `logoutSession` is the only exported logout thunk: it clears local state first, then
  revokes the refresh token server-side. Repeated calls share one in-flight request.
- Selectors: `selectCurrentUser`, `selectUserId`, `selectAuthToken`.

`AuthProvider` exposes the same data through `useAuth()` so older components keep
working. It owns no state, so login/logout propagates to every consumer immediately.

## 2. HTTP layer — `components/utils/axiosInstance.js`

```js
const api = axios.create({
  baseURL: "/api",            // or VITE_API_BASE_URL/VITE_API_URL, normalised to end in /api
  timeout: 120000,
  adapter: cachedAdapter,     // short-lived response cache
  withCredentials: true,      // httpOnly refresh cookie
});
```

### Request interceptor

1. **Cache key** — for cacheable reads (`GET`), build a per-user key from
   `auth.user._id`, URL and params. A fresh hit marks the request so the counter is skipped.
2. **Loading counter** — increments `ui.loadingCount` unless `config.skipGlobalLoader`.
3. **Authorization** — attaches `Bearer <token>` from Redux when present.
4. **Idempotency** — `ensureIdempotencyKey(config)` adds `Idempotency-Key` to financial
   mutations, so a retried write replays instead of duplicating.

### Response interceptor

| Situation | Behaviour |
| --- | --- |
| Success | Clears the response cache if the request was a mutation; decrements the counter |
| `401` (not an auth endpoint, first time) | Releases the counter, awaits one shared refresh, retries the request once |
| Refresh fails | `endSession()`: clear cache, Redux logout, legacy storage cleanup, redirect to `/login` |
| Network/timeout, safe method, first time | Waits 2 s and retries once |
| Anything else | Releases the counter and rejects |

Auth endpoints are exempt from refresh/redirect so a wrong password cannot loop.

### Token refresh

`refreshAccessToken` wraps `requestRefresh` in `createSingleFlight`, so N concurrent
`401`s produce exactly one `POST /api/user/refresh-token`. The call uses raw `axios`
(not the instance) to avoid re-entering the interceptor, authenticates with the httpOnly
cookie, and dispatches `updateToken` with the new access token.

### Uploads

`uploadMultipart(url, body, { size })` posts through the instance. When the payload
exceeds the Vercel proxy limit (4.5 MB) it posts to `DIRECT_API_BASE_URL` instead — the
backend origin baked in at build time from `BACKEND_URL`. A `413` from the proxy takes
the same direct path, which also covers multipart overhead.

## 3. Response cache — `components/utils/requestCache.js`

- Only `GET` requests are cacheable; writes never create a key.
- Keys are scoped by user id (`auth.user._id`), URL and serialized params, so two
  accounts on one browser never share entries.
- `getOrFetch` coalesces concurrent requests for the same key into one network call.
- A successful mutation clears the whole cache — correctness over micro-optimisation,
  because any write can change a dashboard total.
- `endSession()` also clears it.
- TTL is deliberately short (seconds), which is enough to collapse the dashboard's
  fan-out without serving stale balances.

## 4. HTTP policy — `components/utils/httpPolicy.js`

| Helper | Purpose |
| --- | --- |
| `createSingleFlight(fn)` | One shared promise per burst of calls |
| `ensureIdempotencyKey(config)` | Adds `Idempotency-Key` on financial mutations |
| `isMutatingMethod(method)` | `POST/PUT/PATCH/DELETE` detection |
| `isAuthExemptRequest(config)` | Login, signup, forgot/reset endpoints |
| `isRetryableNetworkError(error)` | No response, timeout, or connection reset |
| `shouldRetryMethod(method)` | Safe-method check before a network retry |

## 5. Session helpers — `components/utils/session.js`

- `clearLegacyAuthStorage()` removes older storage keys left by previous versions.
- `redirectToLogin()` is guarded so several simultaneous failures navigate once.
- `resetRedirectGuard()` re-arms the guard after a successful login or refresh.

## 6. Loading state

`uiSlice` keeps `loadingCount` (parallel requests) and the derived `isLoading` boolean.
Only `Login` and `Signup` read it, to disable the submit button and show a spinner.
Page loading uses skeletons instead; see [01-architecture.md](01-architecture.md).

## 7. Rules for adding data

1. New shared read → add a slice only if more than one page renders it; otherwise keep
   it in the page.
2. New endpoint → call it through `axiosInstance`, never raw `fetch`, so auth, retries,
   idempotency and cache invalidation stay consistent.
3. New mutation → it must go through the instance so the response cache is cleared.
4. Never read tokens from storage inside components; the interceptor already attaches
   them.
