# AI usage

I built this project with Claude Code as my coding agent. This file covers what I asked it
to do, how I checked its output, and the decisions I made myself.

## Tools

- **Claude Code** (Anthropic CLI agent, model Claude Opus 5.5) for planning, implementation
  of both repositories, tests, documentation, local verification and a final pre-submission
  review.
- **Impeccable**, a design plugin that runs inside Claude Code, for the UI design pass (below).
- No other AI tools. No paid external APIs are used by the application itself.

## Pre-existing work

Only open-source libraries, used as published: Django, Django REST Framework, SimpleJWT,
drf-spectacular, django-cors-headers, WhiteNoise and gunicorn on the API; React, Mantine,
TanStack Query, React Router, zod, Recharts (via Mantine charts), Tabler icons and the IBM
Plex fonts (Fontsource) on the UI; Playwright, Vitest and openapi-typescript for testing and
types. No starter repository, template or other applicant's work was used. The application
code, tests and documentation were written for this assessment.

## What the agent was asked to do

Build a first pass of both repositories from the brief. The emphasis was on maintainable
structure over feature count: thin views with service and selector layers, database-enforced
invariants, capability-based permissions, generated API types, and a repeatable Playwright
suite. I then ran it in the browser, deployed it, and iterated on what I found.

## How the output was verified

Nothing was accepted on the strength of "it compiled". Every layer was executed:

| Check | Result at submission |
|---|---|
| `pytest` (API) | 121 passed |
| `ruff check` / `ruff format --check` | clean |
| `manage.py makemigrations --check` | no pending migrations |
| `manage.py spectacular --validate --fail-on-warn` | schema valid, no warnings |
| `tsc -b` (strict) / ESLint | clean |
| Vitest | 37 passed |
| `npm run build` | succeeds |
| Playwright against the real running API and UI | 27 passed, run twice against the same DB |
| Manual smoke test with HTTP calls | login, 403 for auditor writes, 409 conflicts, 400 field errors, ETag → 304 |
| Visual check | screenshots of map, dialog, dashboard, users, mobile and dark mode reviewed; a table layout issue was fixed |

## Concrete corrections made during verification

These are real defects that running the code exposed; they were not visible from reading it:

1. **Circular import:** the global DRF permission class imported `rest_framework.views` at
   runtime, which DRF itself imports while loading settings. Fixed with `TYPE_CHECKING`-only
   imports.
2. **Wrong error code for 404s:** DRF passes the original `Http404` to the exception handler,
   so the envelope reported `"error"` instead of `"not_found"`. Caught by a pytest assertion;
   fixed by reading the code from `ErrorDetail`.
3. **Flaky tests from shared throttle state:** login-throttle counters live in the cache and
   leaked between tests. Two quick runs produced a 429. Fixed by clearing the cache per test,
   and an explicit rate-limit test was added.
4. **Password reset did not revoke refresh tokens:** reading SimpleJWT's source showed that
   its refresh endpoint does not check password changes. Password reset and deactivation
   now explicitly blacklist all outstanding refresh tokens (tested).
5. **Seed would reject valid evaluator passwords:** Django's similarity and common-password
   validators could refuse a password that satisfies the brief's 12–128/no-whitespace rule.
   The seed command now applies exactly the published rule.
6. **Network blips would have logged users out:** the first version of the HTTP client
   cleared the session whenever a token refresh failed, even on network errors. It now clears
   the session only when the server rejects the refresh token.
7. **OpenAPI enum name collisions** (`kind`, `status`) produced unstable generated type names.
   Fixed with explicit `ENUM_NAME_OVERRIDES`; the generator now runs with `--fail-on-warn`.
8. **Playwright selectors:** a field's label text includes the "required" asterisk, so the
   tests use role and accessible-name locators. `test.use({ storageState })` also applies to
   `browser.newContext()`, so a "fresh" user context was silently signed in as admin. It now
   passes an explicit empty state.
9. **A flaky test that the database constraint caught:** a fixture passed
   `unloaded_at=timezone.now()` while `loaded_at` used its default, which is evaluated a few
   microseconds later. The `pallet_unloaded_after_loaded` CHECK constraint rejected it about
   half the time. The constraint was right; the test now sets both timestamps explicitly.
   Found by running the suite 10 times in a row (10/10 green afterwards).
10. **A test depending on the environment:** the rate-limit test assumed the default throttle,
    so it failed once a local `.env` raised `LOGIN_THROTTLE_RATE`. The test now pins its own
    rate with `monkeypatch`.
11. **Toolchain on the dev machine:** Windows Smart App Control blocks Rollup's unsigned native
   binary. Replaced with Rollup's official WASM build through an npm `overrides` entry
   (documented in the README).

12. **Cold starts after deploying:** on the hosted demo, the first sign-in after the free
    Render API had gone to sleep simply failed. I added a `/health/` poll that starts when the
    login page opens, shows "Waking up the server" and holds the sign-in until the API
    answers, plus a Playwright test that fakes a slow start.

## Pre-submission review

Before submitting I had Claude Code act as a strict evaluator. It re-ran the evaluator's
steps on clean clones (fresh SQLite file, `migrate`, `seed_demo` twice, servers on
non-default ports, credentials only from environment variables). It also probed the API
directly: concurrent loads and unloads, every role against every endpoint, session
revocation after password reset and deactivation, input validation, and the history maths
at day boundaries in two time zones. All of that passed. The findings were mostly about the
documentation, and I decided what to do with each:

- **Fixed:** placeholder links and stale test counts in the READMEs and this file; a false
  claim in `DESIGN.md` that the `Movement` model already supported moves between locations;
  the chart caption said "warehouse time zone" without naming it, so it now shows the UTC
  offset (DESIGN.md §6 explains why days follow the warehouse, not the viewer); unused
  exports in the UI; the Django admin offered a pallet delete button that could only fail.
- **Docs that overclaimed:** `DESIGN.md` said the chart takes "one SQL query" and that
  current stock uses the same filter as the history. Checking the code showed two queries
  (one aggregate for every day, plus the capacity) and a different filter for current stock,
  kept consistent by a `CHECK` constraint. I corrected the wording and the docstring and added
  a test that pins the query count, so the claim can't silently become false again.
- **Cut:** a `simulate_activity` command and a scheduled GitHub Actions job that wrote sample
  loads and unloads to the hosted database to keep the demo chart moving. It was beyond the
  brief and needed the production database URL as a GitHub secret. `reset_sample_data`
  covers the same need on demand.
- **Left as is, and documented:** two browser tabs refreshing an expired token at the same
  moment can, rarely, sign both out (DESIGN.md §5). Logout leaves an already-issued access
  token valid until it expires (DESIGN.md §8).

## Remaining uncertainty

- The app is deployed on Render (UI static site and API web service) with Neon PostgreSQL.
  I checked `/health/`, Swagger, the CORS preflight from the UI origin, and that the UI bundle
  points at the hosted API.
- The tests run on SQLite. On PostgreSQL, stock operations serialise on a `SELECT … FOR UPDATE`
  lock on the shuttle row; that path runs only on the hosted deployment and is not covered by
  an automated test.
- `NUM_PROXIES=1` on Render assumes a single proxy hop for client-IP throttling. If Render
  adds more hops, all users would share one login-throttle bucket. This needs checking on the
  live deployment.
- The suites were run on Windows and macOS (Node 20.19, fresh clone, evaluator-style run:
  27/27 Playwright). They have not been run on Linux, and there is no CI.

## UI design pass with Impeccable

After the first pass I used **Impeccable** (`pbakaus/impeccable`, v4.11.1) to review and
improve the UI. It runs locally inside the same Claude Code session and adds design
playbooks, an anti-pattern detector and review subagents.

What came out of it, and what I decided:

- **Accessibility audit:** light-mode status colours and dimmed text failed WCAG AA
  (2.2–3.3:1), the live indicator re-announced every second, there was no `h1`, and pallet
  numbers were cut off on phones. All fixed. A computed-contrast check over every text node
  (all pages, light and dark, 390/640/1440 px) now reports 0 failures.
- **A real bug:** on screens ≤ 992 px the unload confirmation opened *behind* the details
  drawer, invisible but holding keyboard focus on the destructive button. I reproduced it in
  the browser before fixing it. Unload now confirms as a second step inside the drawer, and
  every confirmation starts with focus on **Cancel**. A mobile Playwright test covers it and
  fails on the old code.
- **Visual direction:** I chose the "floor-marking" look (IBM Plex, slate shell,
  hazard-striped A1, a 24-bay meter). The colour and type values live in
  `src/app/tokens.css` and `src/app/theme.ts`.
- **Overrides:** the tool proposed that occupied cells should not be red. I kept green for
  free and red for occupied because the brief requires it, with text and an icon so colour
  is never the only cue. It also wanted to regenerate `DESIGN.md` as a visual spec; I
  declined, because that file is the system-design document.
- **Deferred:** a shuttle chip in the header, a mobile bottom tab bar, map-based destination
  picking, inventory sorting/export, and a phone layout for the inventory table (it still
  scrolls horizontally). The Users and Login pages inherit the theme but were not redesigned.

The design work is in commits `65a12ed` and `cc855dc`.
