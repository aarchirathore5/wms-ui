# Design

## 1. Interpretation of the brief

A small, single-site warehouse: 25 grid cells, one transfer point (A1), 24 single-pallet
storage locations and one shuttle. People in three roles share one live view of the floor.
Operations are instantaneous (no motion simulation), but they are treated as **physical,
non-idempotent actions**:

- Every load and unload is confirmed by the server before the UI shows it.
- Every load and unload is recorded in an audit log.
- Concurrent conflicting actions must fail safely rather than corrupt stock.

## 2. Architecture

```
React SPA (Vite)                         Django REST API                       Database
───────────────────                      ─────────────────────────             ───────────────
pages/features ── TanStack Query ─JSON─▶ views (thin)                          SQLite (local)
  polling 3 s, ETag/304                    │ serializers: input shape          PostgreSQL (hosted)
auth: JWT + capabilities                   ▼                                   constraints enforce
generated OpenAPI types                  services.py (writes, transactions)    the invariants
                                         selectors.py (reads, fixed #queries)
                                         core: error envelope, permissions
```

- **Thin views, services and selectors.** HTTP concerns stay in views. Business rules live in
  `warehouse/services.py` (writes) and `warehouse/selectors.py` (reads) as plain functions.
  Management commands and tests reuse them without HTTP.
- **One error format.** Every error is `{"error": {code, message, fields?}}`. Services raise
  plain `DomainError` subclasses (for example `LocationOccupied`, HTTP 409, field `location`).
  A single DRF exception handler converts them. The UI puts `fields` next to the matching
  inputs and shows everything else as an alert.
- **Contract-first types.** drf-spectacular produces an OpenAPI schema, and `openapi-typescript`
  turns it into `src/api/schema.gen.ts`. UI types are aliases of these generated types, so a
  backend contract change becomes a TypeScript compile error.

**API surface** (all under `/api/v1/`; Swagger at `/api/docs/`):

| Endpoint | Who |
|---|---|
| `POST auth/login/`, `auth/refresh/`, `auth/logout/` · `GET auth/me/` | anyone / signed in |
| `GET locations/` (the 25 cells with their pallet), `locations/{code}/` | signed in |
| `GET pallets/` (`?status=`, `?search=`, `?location=`), `pallets/{id}/` (with movement history) | signed in |
| `POST pallets/` (load), `pallets/{id}/unload/` | `operate_stock` |
| `GET shuttles/`, `shuttles/{identifier}/` | signed in |
| `GET dashboard/summary/`, `dashboard/occupancy-history/?days=`, `movements/` | `view_dashboard` |
| `GET POST users/`, `GET PATCH users/{id}/`, `POST users/{id}/set-password/` | `manage_users` |

`GET /health/` (no sign-in) answers 200 only when Django runs and the database responds.

## 3. Data model

```
User(role)                Location(code, column, row, kind: transfer|storage)  ← 25 rows, data migration
   │                         ▲  ▲
   │ actor                   │  │ location (current, or last for unloaded pallets)
   ▼                         │  │
Movement(kind: load|unload, occurred_at) ──▶ Pallet(pallet_number, barcode, product_name, quantity,
   │                                               status: stored|unloaded, loaded_at, unloaded_at, is_sample)
   └── shuttle ──▶ Shuttle(identifier, status, battery_percent, last_operation_at)
```

**Invariants enforced by the database**, not only in Python:

| Rule | Mechanism |
|---|---|
| A storage location holds at most one pallet | Partial unique index on `location` `WHERE status='stored'` |
| Pallet numbers and barcodes are unique among pallets in stock | Partial unique indexes |
| Quantity ≥ 1; battery 0–100; role is a known value | `CHECK` constraints |
| `status` and `unloaded_at` agree; unload not before load | `CHECK` constraints |
| The grid is exactly A–E × 1–5 | `CHECK` + unique (column,row) |

Unloaded pallets are **kept** (`status=unloaded`). The pallet table is therefore a complete
lifecycle record. It feeds the history chart, and a pallet number can be reused once its
pallet has left. `Movement` is an append-only audit log of who did what, when and with which
shuttle; the Django admin makes it read-only.

## 4. Roles and permissions

Roles map to **capabilities** in exactly one place (`accounts/roles.py`):

| Capability | Admin | Auditor | Technician |
|---|:-:|:-:|:-:|
| View map, pallet details, shuttle (any signed-in user) | ✓ | ✓ | ✓ |
| `view_dashboard`: summary, history, movement log | ✓ | ✓ | |
| `operate_stock`: load, unload | ✓ | | ✓ |
| `manage_users`: create users, roles, passwords, access | ✓ | | |

- **Backend:** a global `CapabilityPermission` reads what each view declares
  (`required_capability`, or a per-action `required_capabilities`). Endpoints are protected
  by default. A pytest matrix covers every role × endpoint, and Playwright checks the 403s too.
- **Frontend:** `/auth/me/` returns the user's capabilities. Navigation, buttons and route guards
  use `can('operate_stock')` and similar checks, so the UI contains no role logic.
- The role is read from the database on every request. A role change or deactivation applies
  to existing sessions immediately.

**User administration decisions**

- Admins may assign only *auditor* or *technician*. Admin accounts are created out-of-band
  (`seed_demo` / `createsuperuser`) and cannot be edited through the API. This blocks
  privilege escalation through a hijacked admin session and prevents admins from locking
  themselves out.
- "Remove access" **deactivates** the account rather than deleting it, which keeps the audit
  trail intact. Deactivation and password resets revoke every refresh token straight away.
  Access tokens fail on their next use: `CHECK_USER_IS_ACTIVE` covers deactivation and
  `CHECK_REVOKE_TOKEN` (a hash of the password hash) covers password resets.
- Passwords: 12–128 characters, no whitespace, plus Django's common, numeric and similarity
  validators. `seed_demo` applies only the published 12–128/no-whitespace rule so that
  evaluator-chosen passwords are always accepted.

## 5. Workflows, validation and failure handling

**Load** (technician/admin): pallet number, barcode, product, quantity, destination.

1. The UI validates with zod for instant feedback. The destination list contains only free
   locations, and if a polled update shows the chosen cell was taken meanwhile, the dialog
   warns before submit.
2. The API serializer validates shape and normalises values: identifiers are upper-cased
   (scanner and human input match), whitespace is collapsed, quantity is 1–100,000, and the
   location must be A1–E5 but not A1.
3. `load_pallet` runs in one transaction. It locks the shuttle row (one shuttle means one
   transfer at a time), re-checks state (location free, pallet number and barcode not in
   stock, shuttle available) with precise messages, then writes the pallet, the movement and
   the shuttle's `last_operation_at` together.
4. If a concurrent request slips between check and insert, the partial unique index raises
   `IntegrityError`, which becomes **409 `concurrent_modification`**. Nothing is partially
   written (tested).

**Unload:** the UI asks for confirmation and spells out the consequence. The request targets a
**pallet id**, not a location, so a stale screen can never unload a different pallet that has
since arrived in the same cell. Unloading twice returns 409 `pallet_not_in_stock`.

**Shuttle guard:** operations are refused (409) if the shuttle is not `idle` or its battery is
below 10 %. The UI does not wait for that error. Users who operate stock see a "Stock
operations paused" banner on the map, with Load/Unload disabled. They get a notification on
any page when the shuttle stops, and another when it is available again (the shuttle is
polled every 10 s). With the seeded data this never triggers; it can be demonstrated by
editing the shuttle in `/admin/`.

**UI failure handling:**

- Mutations are never retried automatically, and the submit buttons disable while pending,
  so a double click cannot cause a double load.
- On any mutation result the stock cache is invalidated, so a 409 immediately refreshes the
  stale map.
- Polling errors keep the last known data and show a "Connection problem" badge.
- An expired access token is refreshed transparently, and concurrent 401s share one refresh.
  Refresh tokens are single-use, so if another tab already used ours, the tab adopts the new
  pair that tab stored instead of signing out. One narrow race remains: if the other tab's
  new pair has not reached this tab yet when its refresh is rejected, both tabs sign out.
  It needs two tabs open past the 15-minute token lifetime and costs one extra sign-in.
- **Cold starts on free hosting:** the API sleeps when idle, and during the 30–60 s it takes to
  start, browser requests fail rather than wait. `src/api/serverWake.ts` asks `GET /health/`
  (200 only when Django runs and the database answers) every 3 s, with a 10 s limit per
  attempt, for up to 90 s. The login page starts this as soon as it opens, shows "Waking up the
  server" if it takes longer than 3 s, and sends the sign-in only once the server is up.
  Restoring a saved session waits the same way. Locally the first check answers at once, so
  nothing is shown.
- Barcode scanners send Enter after a scan; in the barcode field, Enter moves focus instead of
  submitting.

**Live updates:** the map polls every 3 s while the tab is visible (requirement: 5 s). The API
adds ETags and `Cache-Control: private, no-cache`, so an unchanged map is answered with an
empty **304**. Cells are memoised, and React Query keeps object identity for unchanged data,
so a poll re-renders only cells that actually changed.

## 6. Historical occupancy chart

- **Definition:** for each of the last 7 days (today included), `occupied` is the number of
  pallets in stock at **23:59:59.999999 in the warehouse time zone** (`Asia/Kolkata`,
  configurable). For **today** the snapshot is taken at the current moment, so the last bar
  always equals the live map. `free = 24 − occupied`.
- **Time zones:** timestamps are stored in UTC. A "day" has to be cut in *some* zone, and a
  warehouse's day belongs to the site, not the viewer: two auditors in different countries
  must see the same number for the same date. So days follow the warehouse zone, and the
  chart caption names it with the UTC offset the API writes into each day's `as_of`
  (e.g. "UTC+05:30"). Individual timestamps elsewhere (movements, load times) are shown in
  the viewer's local time.
- **Computation:** a pallet is in stock at time *t* when `loaded_at ≤ t` and (`unloaded_at` is
  null or `> t`) (`stored_at(t)` in `warehouse/models.py`). All days are counted in **one
  aggregate query** using conditional aggregation (`COUNT(*) FILTER (WHERE …)` per day), plus
  one query for the capacity. A test pins this at two queries for 1, 7 or 31 days.
- **Why today always matches the map:** the map counts pallets with `status='stored'`, while
  the chart applies `stored_at(now)`. A `CHECK` constraint ties `status` to `unloaded_at`, so
  both select the same rows, and a test asserts that the last bar equals the live count.
- **Sample history:** `seed_demo` replays a deterministic sequence of loads and unloads over
  the 8 days before the seed runs (`random.Random(seed)`). It writes them as ordinary `Pallet` and `Movement`
  rows flagged `is_sample=True`, with timestamps relative to when the seed runs, so the chart
  always covers "the last 7 days". It runs once, uses only locations free at seed time, and
  never exceeds 17 occupied, leaving room for manual testing. Because the history is real
  data, the stock left at the end of the replay **is** the current warehouse state.
- **Long-running demos:** the history is relative to when the seed ran, so after a week it
  scrolls out of the chart and only real activity remains. Rerun
  `reset_sample_data --confirm-database <name>` to regenerate it relative to now.
- **Trade-off:** intraday peaks are not shown (end-of-day snapshot only). Capacity is assumed
  constant at 24.

## 7. Assumptions

- **Barcode = the pallet's label barcode** (SSCC-style), so it is unique among pallets in
  stock. If it were meant as the product's barcode, remove one partial unique constraint.
- Pallet numbers may be reused after the pallet leaves.
- One pallet holds one product line with a positive integer quantity.
- A1 never stores stock. Loading represents "palletise at A1 → transfer"; unloading means
  "transfer to A1 → leaves stock". No tray-clear step exists.
- There is a single shuttle. The service locks "the first shuttle", and the schema already
  supports more.

## 8. Security notes and trade-offs

- **JWT in `localStorage`** keeps sessions across reloads with the UI and API on separate
  hosts. `onrender.com` is on the Public Suffix List, so the two subdomains are different
  sites to the browser and cannot share a cookie. An httpOnly-cookie design would need
  third-party cookies, which browsers increasingly block, or a custom domain, which the brief
  rules out. Mitigations: React escapes all output and there is no
  `dangerouslySetInnerHTML`; access tokens last 15 minutes; refresh tokens rotate, are
  blacklisted after use and are revoked on logout, password reset and deactivation.
- **Logout is not instant for access tokens.** Access tokens are stateless, so one copied
  before logout keeps working until it expires (at most 15 minutes). Password reset and
  deactivation do cut access tokens off immediately (§4). A server-side deny-list would close
  the gap at the cost of a lookup on every request.
- Login is rate-limited per IP (`30/min`, configurable). Unknown-user and wrong-password
  attempts return the same message, so accounts cannot be enumerated.
- **Polling vs WebSockets:** polling with ETags is simple, cacheable, works on free hosting
  and meets the 5-second requirement. Push would only matter at much larger scale.
- **SQLite vs PostgreSQL:** SQLite uses WAL mode and `BEGIN IMMEDIATE`, so writers queue
  instead of failing. `select_for_update` is a no-op on SQLite but the database already
  serialises writes there. The partial unique indexes behave the same on both databases.

## 9. Testing approach

Each layer tests what it can prove most cheaply:

- **pytest (API, 121 tests):** the rules that must hold whatever the UI does. Database
  constraints (inserts that bypass the services must fail), the permission matrix for every
  role × endpoint, stock rules including a simulated race between check and insert (409, and
  nothing written), session revocation, history maths at day boundaries, and seeding that is
  repeatable and never touches real stock.
- **Playwright (27 tests):** the real UI against the real API, signing in as each role. Tests
  assert the **server state** as well as the screen (after a load, the map, the pallet details,
  the movement log and the API all agree). They also cover the 5-second update between two
  sessions, the 403s returned by the API, and a phone viewport. Only two things are faked with
  `page.route`: a cold start, and the shuttle going unavailable (only the Django admin can
  change it).
- **Vitest (37 tests):** pure UI logic: grid helpers, form schemas, formatting, the cold-start
  wait.

Data strategy: each test creates uniquely named pallets and a fixture unloads them even when
the test fails, so the suite can run repeatedly against the same database. It runs serially
because every test shares one 24-slot warehouse, with no retries so flakiness stays visible.

Gaps: tests run on SQLite; the PostgreSQL row-lock path runs only on the hosted deployment.
There is no CI, and the suites have been run on Windows only.

## 10. Deferred work

- Moving a pallet between storage locations. This needs a `move` movement kind and a
  source location on `Movement`, which today records only loads and unloads at one location.
- Shuttle telemetry and status editing in the UI (only the Django admin today).
- Server-sent events or WebSockets for push updates; an offline-capable PWA for floor devices.
- Audit export (CSV) and date-range filters on the dashboard.
- A CI pipeline (GitHub Actions) running ruff, pytest, tsc, ESLint, Vitest and Playwright
  against containers.
