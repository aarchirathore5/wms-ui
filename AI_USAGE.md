# AI usage

> **Status:** the first pass was produced with an AI coding agent. The "My review" section
> at the bottom is mine to complete before submission, with what I changed after reading
> the code myself.

## Tools

- **Claude Code** (Anthropic CLI agent, model Claude Opus 5.5) for planning, implementation
  of both repositories, tests, documentation and local verification.
- No other AI tools. No paid external APIs are used by the application itself.

## What the agent was asked to do

Build a first pass of both repositories from the brief. The emphasis was on maintainable
structure over feature count: thin views with service and selector layers, database-enforced
invariants, capability-based permissions, generated API types, and a repeatable Playwright
suite. I then review the code, run it in the browser and iterate.

## How the output was verified

Nothing was accepted on the strength of "it compiled". Every layer was executed:

| Check | Result at hand-off |
|---|---|
| `pytest` (API) | 118 passed, run twice back-to-back |
| `ruff check` / `ruff format --check` | clean |
| `manage.py makemigrations --check` | no pending migrations |
| `manage.py spectacular --validate --fail-on-warn` | schema valid, no warnings |
| `tsc -b` (strict) / ESLint | clean |
| Vitest | 26 passed |
| `npm run build` | succeeds |
| Playwright against the real running API and UI | 25 passed, run twice against the same DB |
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

## Remaining uncertainty

- The hosted deployment (Render for the UI and API, Neon for the database) is configured
  (a `render.yaml` in each repository) but had not been deployed at the time of this first pass.
- `NUM_PROXIES=1` on Render assumes a single proxy hop for client-IP throttling. If Render
  adds more hops, all users would share one login-throttle bucket. This needs checking on the
  live deployment.
- The suite was run on Windows only. CI on Linux is deferred.

## My review (to complete)

- [ ] Read every file in `accounts/`, `warehouse/`, `core/` and `src/`, and noted what I changed.
- [ ] Ran the app as each role in the browser.
- [ ] Deployed and verified the hosted URLs.
- *Changes I made after review:* …

## UI design pass with Impeccable

After the first pass I used **Impeccable** (`pbakaus/impeccable`, v4.11.1), a design-quality
plugin for Claude Code, to review and improve the UI. It runs inside the same Claude Code
session (same model). It adds design playbooks, a deterministic anti-pattern detector, and
review/documentation subagents. It ran locally; nothing was uploaded (not signed in).

### What was run, in order

| Step | Impeccable command | Outcome |
|---|---|---|
| 1 | `audit` | Technical audit scored **14/20**. Main findings: light-mode status colours and dimmed text failed WCAG AA (2.2–3.3:1), the live indicator re-announced every second, no `h1`, and pallet numbers truncated on phones. Report: `.impeccable/audit/`. |
| 2 | `doctor` | Flagged `DESIGN.md` as stale. This was a false positive: it treats any `DESIGN.md` as a visual spec, and ours is the system-design document. **I declined its suggested fixes** (regenerating or compacting `DESIGN.md`), which would have overwritten this document. |
| 3 | `critique` (Warehouse map, Auditor dashboard) | Two isolated subagents: a design review, and a detector/browser pass. Scores: map **26/40**, dashboard **24/40**. It found a real **P0 bug**: on screens ≤ 992px, the unload confirmation opened *behind* the details drawer, invisible but holding keyboard focus on the destructive button. I verified this independently in the browser before acting on it. |
| 4 | `harden` | P0 fixed: unload confirms as a second step inside the drawer, the drawer steps aside for the Load dialog, and every confirmation starts with focus on **Cancel**. A mobile Playwright regression was added and confirmed to **fail on the old code**. |
| 5 | `init` | Wrote `PRODUCT.md` (users, purpose, constraints) after a short interview. |
| 6 | Visual direction build, then finish review, then documentation | I chose the visual direction ("floor-marking": IBM Plex, slate shell, hazard-striped A1, panels with header bars, readout strip with a 24-bay meter). The finish-reviewer subagent returned **fix** (5 items); after the fixes it returned **ship**. The documenter wrote the visual spec to **`docs/VISUAL_DESIGN.md`** (not `DESIGN.md`) plus `.impeccable/design.json`. |
| 7 | Requirement correction | The critique had proposed "occupied is not red". **I overrode that**: the brief mandates green for free and red for occupied. The palette was restored (tint + dark text + icon + caption, colour never the only cue), the chart went back to stacked Occupied + Free with a legend, and the rule is now recorded in `PRODUCT.md` so later passes don't revert it. |

Commits: `65a12ed` (P0 fix and visual system) and `7872a21` (brief-mandated green/red palette).

### How the output was verified

| Check | Result |
|---|---|
| `tsc -b` / ESLint | clean |
| Vitest | 31 passed (adds unit tests for the pallet-number split on narrow bays) |
| Playwright e2e (desktop and mobile projects) | 26 passed |
| Impeccable detector on changed files | 0 findings |
| Computed-contrast probe over every text node: Login, Map (with and without a selection), Shuttle, Dashboard, Users; light and dark; 390 / 640 / 1440px | 0 failures, from dozens in the audit |
| Bay and chart colours measured from computed styles, light and dark | text 6.8–11.1:1; bay borders and chart series ≥ 3.45:1 against the panel |
| `npm run build` | succeeds; self-hosted fonts add about 5 KB gzipped of CSS |

### Judgement calls that were mine, not the tool's

- Keeping `DESIGN.md` as the system-design document and putting the visual spec in
  `docs/VISUAL_DESIGN.md`.
- Scope: the P0 and P1 issues only. The shuttle chip in the header, a mobile bottom tab bar,
  a shuttle marker on the map, map-based destination picking, inventory sorting/export and
  a phone layout for the inventory table were deferred.
- Restoring the brief's green/red state colours over the tool's proposed palette.

### Known gaps left open

- Users and Login inherit the theme but were not redesigned (stock role-badge hues, a
  shadow on the login card).
- On phones the inventory table still scrolls horizontally.
- Red and green chart segments are only 1.3:1 against each other. A panel-coloured gap,
  the legend and the Table view carry the distinction.
