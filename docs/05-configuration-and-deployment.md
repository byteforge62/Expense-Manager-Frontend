# Configuration and Deployment

## 1. Environment variables

| Variable | Where | Required | Meaning |
| --- | --- | --- | --- |
| `BACKEND_URL` | Vercel project, **runtime** | Yes in production | Backend origin, e.g. `https://your-backend.onrender.com`. No trailing slash, no `/api`. Read by `api/[...path].js` per request, and baked into the bundle at build time for large-upload bypass. |
| `VITE_DEV_API_TARGET` | Local `.env` | No | Dev proxy target. Default `http://localhost:3001`. |
| `VITE_API_BASE_URL` | Local or deploy | No | Overrides the API base. Normalised to end in `/api`. Bypasses the same-origin proxy, so auth cookies stop being first-party — leave it unset unless the backend is on another origin by design. |
| `VITE_API_URL` | Local or deploy | No | Alias for `VITE_API_BASE_URL`; the explicit `VITE_API_BASE_URL` wins. |
| `VERCEL` | Provided by Vercel | Automatic | Enables the build-time URL guard. Not read by application code. |

`src/.env.example` documents the local and deployed values. No secret ever belongs in a
`VITE_*` variable: anything with that prefix is compiled into the browser bundle.

### Build-time guards (`vite.config.js`)

When `process.env.VERCEL` is set, the build fails instead of publishing a broken site if:

- `BACKEND_URL` is missing;
- `BACKEND_URL` is not an absolute `http(s)` URL;
- `BACKEND_URL` points at loopback (`localhost`, `127.x`, `0.0.0.0`, `[::1]`);
- `VITE_API_BASE_URL` points at loopback.

A loopback `VITE_API_BASE_URL` in a deploy is always a mistake: the deployed browser
cannot reach the developer machine.

## 2. How `/api` is routed

| Environment | Mechanism | File |
| --- | --- | --- |
| Local dev | Vite server proxy `/api` → `VITE_DEV_API_TARGET` (default `http://localhost:3001`) | `vite.config.js` |
| Vercel | Rewrite `/api/:path*` → `/api/[...path]`, an edge function that forwards to `BACKEND_URL` | `vercel.json`, `api/[...path].js` |
| Docker / static host | Serve `dist/`; the host must proxy `/api` to the backend | see §4 |

The edge proxy exists so the browser only ever calls its own origin. That keeps the
refresh cookie first-party (Safari rejects third-party cookies) and means the backend's
CORS and CSRF allowlists only ever see the frontend origin.

Proxy behaviour worth knowing:

- Hop-by-hop headers and `content-length`/`accept-encoding` are dropped in both directions.
- `set-cookie` is forwarded as separate headers, never comma-joined.
- `x-forwarded-host` and `x-forwarded-proto` are set for the backend's absolute URLs and
  CSRF checks.
- Missing `BACKEND_URL` → `503` JSON; unreachable upstream → `502` JSON.
- Responses default to `cache-control: no-store`.
- Bodies are capped at 4.5 MB. Uploads above that (or any `413`) go directly to
  `BACKEND_URL` from the browser, using the Bearer token instead of the cookie.

## 3. Build output

```bash
npm run build      # dist/
npm run preview    # static preview of dist/
```

`dist/` contains `index.html`, hashed assets and one chunk per page. Vendor code is split
into `react-vendor`, `ui-vendor` (MUI + Emotion), `chart-vendor` (Recharts + d3),
`router-vendor`, `state-vendor` and `icon-vendor`, so page changes do not invalidate the
big shared chunks.

`__API_DIRECT_ORIGIN__` is replaced at build time with `BACKEND_URL` (empty in
development and in builds without it). It only powers the large-upload bypass.

## 4. Docker

`Dockerfile` uses `node:20`, runs `npm install`, exposes `5173` and starts the **Vite dev
server** with `npm run dev -- --host`. It is a development/demo container, not a
production image: the dev server proxies `/api` to `VITE_DEV_API_TARGET` (default
`http://localhost:3001`), which must be reachable from inside the container. For a
production deployment, build `dist/` and serve it from a static host or CDN, with a
reverse proxy for `/api` (see §2 and §5).

## 5. Deploying to Vercel

1. Import the repository with `Expense-Manager-Frontend` as the project root.
2. Build command `npm run build`; output directory `dist`.
3. Set `BACKEND_URL` for **Production and Preview** to the backend origin.
4. Deploy. Verify:
   - `GET https://<frontend>/api/health` returns `{"status":"ok"}` (proves the proxy);
   - signing in sets a first-party refresh cookie;
   - a large image upload (> 4.5 MB) succeeds through the direct path.

`vercel.json` also rewrites every non-`/api` path to `index.html`, so deep links such as
`/private/userdashboard` work on refresh.

## 6. Local checklist

```bash
# terminal 1
cd Expense-Manager-Backend && npm run dev

# terminal 2
cd Expense-Manager-Frontend && npm run dev
```

- Backend must listen on `3001` (or set `VITE_DEV_API_TARGET`).
- The backend's `CLIENT_URL` must be `http://localhost:5173`, otherwise CORS and reset
  links point at the wrong origin.
- Restart Vite after changing any `.env` value; `VITE_*` variables are read at startup.
