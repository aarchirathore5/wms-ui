# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary audience right now: assessment evaluators.** This is a take-home submission. Reviewers sign in with the demo accounts (`demo_admin`, `demo_auditor`, `demo_technician`) and judge craft, clarity and correctness. The product must still credibly serve the three roles below, as if it were deployed.
- **Technicians** load pallets into the warehouse and unload them back out. The device is undecided: phone, tablet or desktop are equally likely, so no form factor gets priority.
- **Auditors** review stock read-only: occupancy, the 7-day history, the inventory and the movement log.
- **Admins** manage users: create accounts, assign the auditor or technician role, reset passwords and remove access. They can also operate stock and view the dashboard.

## Product Purpose

A live view of one small warehouse and the actions that change it. Every load and unload is a physical, non-idempotent shuttle operation. The UI shows a change only after the server confirms it, records it in the audit log, and fails safely when two sessions conflict. Success means every user sees the same accurate floor state within 5 seconds and cannot corrupt stock by accident.

## Positioning

A deliberately small, exact system: a fixed 5×5 floor (A–E × 1–5), one transfer point, one shuttle. It is built so that what is on screen always matches what is on the floor. Invariants are enforced by the database, confirmations come from the server, and every movement is auditable. It does not try to be a general multi-site WMS.

## Operating Context

- **Floor layout:** 25 cells. **A1 is the transfer point**: pallets enter and leave the warehouse there and are never stored there. The other 24 cells each hold at most one pallet.
- **Load:** the shuttle palletises at A1 and moves the pallet to a free storage location. The technician enters the pallet number, barcode (the pallet's label barcode; a scanner can type it), product, quantity and destination.
- **Unload:** the shuttle returns a pallet to A1, where it leaves stock. Unloaded pallets are kept in the records with status *unloaded*.
- **Shuttle unavailable** (charging, maintenance, offline or low battery): loading and unloading are paused, the UI says why, and both resume automatically.
- **Updates:** live by polling about every 3 s. Changes from other sessions appear within 5 s.

## Capabilities and Constraints

- Capabilities come from the API and the UI contains no role logic: `operate_stock` (admin, technician), `view_dashboard` (admin, auditor), `manage_users` (admin only).
- Stack: React 19, TypeScript, Vite, Mantine 8 (including its charts), TanStack Query and React Router. API types are generated from the backend's OpenAPI schema. Django REST API in the sibling `wms-api` repo.
- `DESIGN.md` in this repo is the **system-design document** for the assessment; both READMEs link to it. It is not a visual spec and must not be overwritten or regenerated. The visual spec lives in `docs/VISUAL_DESIGN.md`.
- Deferred, so don't design for it as if it exists: moving pallets between storage cells, shuttle telemetry or editing in the UI, push updates, CSV export and date-range filters.

## Brand Commitments

- The product name stays generic ("Warehouse Management" / "WMS"). There is no company or site brand, logo or invented identity.
- **The brief mandates the state colours:** green for free storage locations and red for occupied ones, each with text and an icon ("Free" + check, pallet number + box) so colour is never the only cue. A1 is marked separately as the transfer point. Visual work must keep this pairing.

## Evidence on Hand

- The demo accounts and seeded pallets and movements from the API's `seed_demo` command.
- `e2e/` Playwright suites and `src/**/*.test.ts` unit tests.
- **Absent, so never fabricate:** customers, a real site name, metrics, testimonials and a production deployment. The hosted links in the README are TODO.

## Product Principles

1. **The screen matches the floor.** Show only server-confirmed state, and always show how fresh it is.
2. **Consequential actions are explicit.** A load or unload is never one accidental tap or keypress away.
3. **State must be readable at a glance, without relying on colour alone.**
4. **Small and exact over broad.** Don't imply capabilities the system doesn't have.

## Accessibility & Inclusion

Target: WCAG 2.2 AA (adopted from the audit and critique plan the user approved). Colour is never the only carrier of state. Respect reduced-motion settings. Operations must work by keyboard and on touch. The interface should hold up for scanner input, which arrives as typing followed by Enter.
