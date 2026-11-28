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
