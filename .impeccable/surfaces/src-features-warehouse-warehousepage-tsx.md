---
version: 1
slug: "src-features-warehouse-warehousepage-tsx"
primary_target: "src/features/warehouse/WarehousePage.tsx"
related_targets: ["src/features/dashboard/DashboardPage.tsx"]
---

# Surface brief: Warehouse map (+ Auditor dashboard)

## Scope and mode
- Primary: Warehouse map (`/`, src/features/warehouse/WarehousePage.tsx). Related: Auditor dashboard (`/dashboard`, src/features/dashboard/DashboardPage.tsx). The theme is global, so Shuttle, Users and Login inherit the world without being redesigned.
- Mode: **Operate**. Standard web controls and the existing AppShell layout stay. The world lends type, palette, density and one signature move.
- Round scope (approved): the P0 and P1 items from the 2026-11-28 critique. That covers the state palette, AA contrast, typeface, mobile cell identity and dashboard KPIs/chart. Out of scope this round: the shuttle chip in the header, a bottom tab bar, the shuttle marker on the map, map-based destination picking, and audit-table sorting/export.

## Audience and task
Technicians load and unload pallets on any device. Auditors read occupancy, ageing and movements. Evaluators judge the craft. The state of every bay must be readable at a glance, without colour alone.

## Constraints
- `DESIGN.md` is the system-design doc and must never be overwritten. The visual system is documented in `docs/VISUAL_DESIGN.md`; read "DESIGN.md" in the FINISH line as that file.
- WCAG 2.2 AA. Reduced motion respected. Existing e2e selectors (`data-testid`, accessible names) are preserved.

## Direction contract
THESIS: The map is the warehouse floor marked out. Free bays are green-tinted, occupied bays red-tinted (the brief mandates this pairing), each with an icon and a caption so colour is never alone, and the shuttle's transfer point A1 is taped in black/yellow hazard stripes. It refuses floating KPI cards and colour-only state.

OWN-WORLD: Grey concrete ground #F3F4F6 (dark #15181C). White panels (dark #1E2227) with 1px #D5DAE0 rules, a 36px panel header bar, 2–4px radius and no shadows. Header bar in slate #1B2430. Free = green tint #EBFBEE, border #2F9E44, dark-green text #1B5E2B, check icon + "Free" (dark: #15301E / #40C057 / #8CE99A). Occupied = red tint #FFF0F0, border #E03131, dark-red text #A51D1D, box icon + pallet number (dark: #3A1A1C / #FA5252 / #FFA8A8). A1 = a #F5C400/#1B1B1B striped frame. Cobalt #2563D6 means act or selected. Destructive actions stay distinct from the occupied tint: a solid danger fill #C42B1C, only on the committing button of a confirm step. IBM Plex Sans for UI; Plex Sans Condensed 600 for bay codes, titles and numbers; Plex Mono for pallet numbers and barcodes; tabular figures throughout.

STORY: A technician sees which bays hold goods, opens one, and loads or unloads through an explicit confirmation. An auditor reads how full the floor is, the oldest pallet, today's moves and the inventory.

FIRST VIEWPORT: Slate header (48px): name, theme toggle, account. A 208px nav rail. The page title (22px condensed) with its live freshness line, and the cobalt "Load pallet" button on the right. The map panel (7/12): header bar with the counts in tabular figures, the 5×5 bay grid with condensed axis labels, and a legend in the same marking language. The details panel (5/12).

FORM: seed: none (pinned) — "Full floor-marking world: Slate/hazard palette, IBM Plex (Sans, Condensed, Mono), 2–4px radius, panel headers, readout strip, shuttle chip in the header, bottom tabs on mobile." Signature move: the floor-marking bay grid, echoed on the dashboard as a 24-segment bay meter and a stacked Occupied (red) + Free (green) chart with a visible legend and a Table view.

PALETTE CORRECTION (2026-11-28): the brief mandates green for free and red for occupied, which supersedes the earlier "occupied is not red" palette. Slate stays the shell colour only.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved
- Shuttle chip, bottom tabs and the shuttle marker are deferred to a later round.
