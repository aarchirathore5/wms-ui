# Warehouse Management System

A full-stack warehouse management app for a 5×5 grid warehouse: a live map, pallet
load/unload operations, shuttle status, an auditor dashboard with 7-day occupancy
history, and admin user management with backend-enforced role permissions.

| | Link |
|---|---|
| UI repository (this repo) | https://github.com/aarchirathore5/wms-ui |
| API repository | https://github.com/aarchirathore5/wms-api · [setup README](https://github.com/aarchirathore5/wms-api#readme) |
| Hosted UI / login | https://wms-ui-eko8.onrender.com (opens the sign-in page) |
| Hosted API | https://wms-api-csa0.onrender.com · Swagger at [`/api/docs/`](https://wms-api-csa0.onrender.com/api/docs/) · health at [`/health/`](https://wms-api-csa0.onrender.com/health/) |
| Design & decisions | [DESIGN.md](DESIGN.md) |
| AI usage | [AI_USAGE.md](AI_USAGE.md) |

Demo usernames: `demo_admin`, `demo_auditor`, `demo_technician`. Passwords are supplied
separately in the submission form and are never committed.

## Stack

- **UI:** React 19 + TypeScript (strict), Vite 7, Mantine 8 (components and charts),
  TanStack Query 5 (server state, polling), React Router 7, zod 4. API types are
  **generated from the backend's OpenAPI schema** (`src/api/schema.gen.ts`).
- **API:** Python 3.12, Django 5.2 LTS, Django REST Framework, SimpleJWT, drf-spectacular,
  SQLite locally and PostgreSQL when hosted.
- **Tests:** Playwright end-to-end (this repo), Vitest unit tests (this repo),
  pytest API suite (API repo).

## Supported runtimes

- **Node.js ≥ 20.19** (Vite 7 requirement). Developed and tested on Node 26.13.
- **Python 3.12** for the API.

## Run locally

Start the API first (full details in the [API README](https://github.com/aarchirathore5/wms-api#readme)):

```bash
cd wms-api
python -m venv .venv && source .venv/Scripts/activate   # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env                                 # fill in the EVAL_*_PASSWORD values
python manage.py migrate --noinput
python manage.py seed_demo
python manage.py runserver 127.0.0.1:8000 --noreload
```

Then the UI:

```bash
cd wms-ui
npm install
npm start                    # http://127.0.0.1:5173 (honours HOST and PORT)
```

### UI environment variables

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` / `API_BASE_URL` / `REACT_APP_API_BASE_URL` | `http://127.0.0.1:8000` | API location (first one set wins, in that order). |
| `HOST`, `PORT` | `127.0.0.1`, `5173` | Dev server binding. |
| `UI_BASE_URL` / `BASE_URL` | `http://127.0.0.1:5173` | Playwright target. |
| `EVAL_*_USERNAME`, `EVAL_*_PASSWORD` | usernames `demo_*` | Playwright credentials (same values given to `seed_demo`). |
| `PLAYWRIGHT_JSON_OUTPUT_FILE` | `test-results/results.json` | JSON report path. |

## End-to-end tests (Playwright)

```bash
npx playwright install chromium     # once
npm test                            # = playwright test (non-interactive)
```

Prerequisites: the API and UI are running, and `seed_demo` has run with the same `EVAL_*`
credentials that are exported to the test process. For local convenience, copy
`.env.e2e.example` to `.env.e2e` (git-ignored); real environment variables take precedence.
Playwright does **not** start servers (no `webServer` block), as the evaluator requires.

Reporters: `list` (console), **full JSON** (`PLAYWRIGHT_JSON_OUTPUT_FILE`) and HTML
(`playwright-report/`). Exit code is non-zero on any failure.

### What is covered (27 tests, Chromium)

| Spec | Verifies |
|---|---|
| `auth.setup.ts` | Real UI login for each role; saves the session for the other specs |
| `auth.spec.ts` | Wrong password → message and no session; deep link survives the login redirect; sign-in during a simulated cold start shows "Waking up the server" and logs in once `/health/` answers; sign-out |
| `access-control.spec.ts` | Auditor read-only (no load/unload UI, 403 page, **API returns 403**); technician has no dashboard/users (UI + API); admin sees everything |
| `stock-operations.spec.ts` | Load through the dialog → map, details, movement history and **server state** agree → unload; client validation sends no request; server 409 duplicate shown on the field; A1 offers no action |
| `live-updates.spec.ts` | Two browser sessions: the auditor sees the technician's load **and** unload within **5 s** |
| `dashboard.spec.ts` | Stats equal API and map; 7-day table ending in today's live value; inventory search; activity feed |
| `shuttle.spec.ts` | Every role sees identifier/status/battery equal to the database values |
| `shuttle-availability.spec.ts` | Shuttle unavailable → "operations paused" banner, Load/Unload disabled; shuttle back → notice and actions re-enabled (the shuttle API response is faked with `page.route`, since only the Django admin can change it) |
| `user-admin.spec.ts` | Create technician → they can sign in → password reset signs them out and the old password fails → remove access blocks sign-in; admin rows are protected |
| `mobile.spec.ts` | Pixel 7 viewport: no horizontal overflow, tap opens the details drawer, burger navigation |

**Data strategy:** tests create uniquely named pallets (`E2E-…`) through a fixture that
unloads them afterwards, even when a test fails. The suite is therefore repeatable against
the same database. It runs serially (`workers: 1`) because all tests share one 24-slot
warehouse. `retries: 0` keeps flaky behaviour visible.

### Recorded results

```
$ npm test            (Windows 11, Node 26.13, Chromium, local API on SQLite)
  27 passed (1.6m)
```

Run like the evaluator: a fresh SQLite file, `migrate` + `seed_demo`, API and UI on
non-default ports, credentials only from environment variables. The suite was run twice in a
row against the same database (27/27 both times) to check repeatability.
JSON stats: `expected=27 unexpected=0 flaky=0 skipped=0`.

Known side effect: `user-admin.spec.ts` leaves one deactivated `e2e_*` user per run.
Removing access, not deleting, is the designed behaviour.

### Other checks

```bash
npm run typecheck    # tsc -b, strict
npm run lint         # ESLint (typescript-eslint, react-hooks)
npm run test:unit    # Vitest: grid logic, validation schemas, formatting, server wake-up (37 tests)
npm run build        # production bundle
npm run api:types    # regenerate src/api/schema.gen.ts from a running API
```

## Deployment (free tier)

Both halves run on **Render**, with the data in **Neon** PostgreSQL. No payment card is
needed. The services were created in the Render dashboard from the public repository URLs.
Each repository also has a `render.yaml` that records the intended settings and can be used
as a Render Blueprint.

- **API:** Render web service (Python, free plan) + **Neon** PostgreSQL (persistent free
  tier). Settings, the same as the API repo's `render.yaml`:
  - Build: `pip install -r requirements.txt && python manage.py collectstatic --noinput &&
    python manage.py migrate --noinput && python manage.py seed_demo`. `seed_demo` is
    idempotent, so every deploy is safe.
  - Start: `gunicorn config.wsgi:application --workers 2 --timeout 60`. Health check `/health/`.
  - Environment: `PYTHON_VERSION=3.12.10`, `DJANGO_DEBUG=false`, `NUM_PROXIES=1`, and the
    secrets `DJANGO_SECRET_KEY`, `DATABASE_URL`, `CORS_ALLOWED_ORIGINS` (the UI origin),
    `CSRF_TRUSTED_ORIGINS` and `EVAL_*_PASSWORD`. Render supplies the service's hostname
    (`RENDER_EXTERNAL_HOSTNAME`), which the settings add to `ALLOWED_HOSTS`.
- **UI:** Render static site. Build command `npm ci && npm run build`, publish directory
  `dist/`. `VITE_API_BASE_URL` is set to the API URL and baked in at build time, so changing
  it needs a redeploy. The API's `CORS_ALLOWED_ORIGINS` must contain the UI origin.
  A **rewrite rule** (`/*` → `/index.html`, action *Rewrite*, not *Redirect*) is required:
  the app has a single HTML page and draws every screen in the browser, so without it,
  refreshing or opening a link such as `/dashboard` returns the host's "Not Found".

## Known limitations

- The free Render API instance sleeps after ~15 idle minutes, and waking it takes ~30–60 s.
  The UI (a static site) loads immediately and checks `/health/` straight away. While the API
  starts, the login page shows "Waking up the server…" and a sign-in waits for it instead of
  failing. It gives up after 90 s with a "try again" message.
- Tokens are kept in `localStorage` (trade-off explained in DESIGN.md §8).
- Shuttle status/battery are static values from the database. They can be edited only in the
  Django admin (`/admin/`); that is not required by the brief. If the shuttle is set to a
  non-idle status or a battery below 10 %, the map pauses stock operations until it is back.
- The sample history is generated once, relative to when `seed_demo` first ran. On a demo
  that stays up for more than a week it scrolls out of the 7-day chart, which then shows only
  real activity. `reset_sample_data` regenerates it (API README).
- Live updates use polling (3 s), not WebSockets.
- `package.json` overrides Rollup with its official WebAssembly build. The development
  machine's Windows Smart App Control blocks Rollup's unsigned native binary. The WASM build
  is functionally identical and works on every OS; builds are slightly slower.
