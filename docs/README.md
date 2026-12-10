# FinTrack — Frontend Documentation

The FinTrack web client: a React 18 single-page application for personal income,
expense, budget, bill, purchase, investment and financial-intelligence tracking.

This folder documents the frontend **only**. Backend behaviour lives in
[`Expense-Manager-Backend/docs`](../../Expense-Manager-Backend/docs/README.md), and the
cross-cutting project documentation stays in the repository root `docs/` folder.

## Stack

| Concern | Choice |
| --- | --- |
| Framework | React 18 (`react`, `react-dom`) |
| Build tool | Vite 6 with the React plugin and Tailwind CSS 4 |
| Routing | `react-router-dom` 7 (lazy route chunks) |
| Global state | Redux Toolkit 2 (`react-redux`) |
| UI system | Material UI 7 + Emotion, Tailwind utilities, custom CSS variables |
| Charts | Recharts 2 |
| Forms | `react-hook-form` |
| Animation | `framer-motion`, `tw-animate-css` |
| Notifications | `sonner` through one `notify` helper and one `AppToaster` host |
| HTTP | Axios with a custom instance, response cache and retry policy |
| Tests | Vitest 4 + Testing Library + jsdom |

## Quick start

```bash
cd Expense-Manager-Frontend
npm ci
npm run dev          # http://localhost:5173
```

The dev server proxies every `/api` request to `http://localhost:3001` (the backend),
so the browser only ever talks to one origin and auth cookies stay first-party. Start
the backend first:

```bash
cd ../Expense-Manager-Backend
npm run dev
```

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server with `/api` proxy |
| `npm run build` | Production bundle into `dist/` |
| `npm run preview` | Serve the built bundle locally |
| `npm test` / `npm run test:run` | Vitest once (jsdom) |
| `npm run test:coverage` | Vitest with V8 coverage, 2 workers |
| `npm run lint` | ESLint over the project |
| `npm run doctor` | `react-doctor` static analysis |

## Documentation index

| File | Covers |
| --- | --- |
| [01-architecture.md](01-architecture.md) | Entry point, providers, routing, lazy loading, theming, bundle strategy |
| [02-folder-structure.md](02-folder-structure.md) | Every directory under `src/`, `api/` and the config files |
| [03-state-and-data.md](03-state-and-data.md) | Redux slices, contexts, Axios layer, caching, auth and refresh flow |
| [04-features.md](04-features.md) | Page-by-page behaviour for user and admin areas |
| [05-configuration-and-deployment.md](05-configuration-and-deployment.md) | Environment variables, dev proxy, Vercel proxy, build, Docker |
| [06-testing.md](06-testing.md) | Test setup, suites, conventions, running tests |

## Conventions at a glance

- **One page = one lazy chunk.** `src/App.jsx` imports pages with `lazy()`; the shell
  (layouts, router, theme) is the only eager code.
- **Loading is local.** Route transitions show skeletons from
  `src/components/common/Skeletons.jsx`; there is no blocking full-screen overlay.
- **Redux holds shared data; pages hold their own UI state.** Dialogs, filters and
  selected rows stay in the page component.
- **Writes invalidate reads.** The Axios layer clears its response cache after any
  successful mutation, so the next read is fresh.
- **Same-origin API.** The client always calls `/api/...`; the proxy is chosen by the
  environment, never hard-coded into components.
