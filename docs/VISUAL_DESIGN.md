---
name: Warehouse Management UI
description: Floor-marking world for a shuttle warehouse. Bays read like taped floor markings, on concrete-grey ground with ruled white panels.
colors:
  cobalt: "#2563d6"
  cobalt-hover: "#1a5cc4"
  cobalt-dark-scheme: "#5b9bff"
  occupied-slate: "#24364d"
  occupied-slate-dark-scheme: "#b7c7db"
  occupied-ink: "#ffffff"
  occupied-ink-dark-scheme: "#0f1722"
  occupied-caption: "#c8d3e0"
  occupied-caption-dark-scheme: "#2a3a4f"
  free-tape: "#8a94a3"
  free-tape-dark-scheme: "#6b7584"
  free-caption: "#556070"
  free-caption-dark-scheme: "#a5afbc"
  hazard-yellow: "#f5c400"
  hazard-black: "#1b1b1b"
  transfer-fill: "#fff0b8"
  transfer-fill-dark-scheme: "#3b3010"
  transfer-caption: "#5c4400"
  transfer-ink-dark-scheme: "#ffd84d"
  transfer-caption-dark-scheme: "#f2e2a6"
  danger: "#c42b1c"
  danger-dark-scheme: "#c93a30"
  error-text-dark-scheme: "#ff8f85"
  concrete-ground: "#f3f4f6"
  concrete-ground-dark-scheme: "#15181c"
  panel: "#ffffff"
  panel-dark-scheme: "#1e2227"
  rule: "#d5dae0"
  rule-dark-scheme: "#343b45"
  ink: "#1b2430"
  ink-dark-scheme: "#e8ecf1"
  ink-muted: "#5b6573"
  ink-muted-dark-scheme: "#a5afbc"
  placeholder: "#6b7480"
  shell-slate: "#1b2430"
  shell-slate-dark-scheme: "#0f1317"
  shell-ink: "#e8ecf1"
  shell-muted: "#a5afbc"
  track: "#e3e7ec"
  track-dark-scheme: "#2c323a"
typography:
  headline:
    fontFamily: "IBM Plex Sans Condensed, IBM Plex Sans, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 600
    lineHeight: 1.2
  title:
    fontFamily: "IBM Plex Sans Condensed, IBM Plex Sans, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.25
  readout-value:
    fontFamily: "IBM Plex Sans Condensed, IBM Plex Sans, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: 1.1
    fontFeature: "tnum"
  bay-code:
    fontFamily: "IBM Plex Sans Condensed, IBM Plex Sans, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1
  label:
    fontFamily: "IBM Plex Sans Condensed, IBM Plex Sans, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
  body:
    fontFamily: "IBM Plex Sans, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.55
  field-label:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
  caption:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.2
  mono:
    fontFamily: "IBM Plex Mono, ui-monospace, Cascadia Mono, Consolas, monospace"
    fontSize: "0.875rem"
    fontWeight: 500
    fontFeature: "tnum"
rounded:
  hairline: "1px"
  xs: "2px"
  sm: "3px"
  md: "4px"
spacing:
  bay-gap-mobile: "4px"
  bay-gap: "6px"
  xs: "10px"
  panel-pad: "12px"
  md: "16px"
  lg: "20px"
components:
  button-primary:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.panel}"
    rounded: "{rounded.sm}"
    height: "36px"
    padding: "0 18px"
  button-primary-hover:
    backgroundColor: "{colors.cobalt-hover}"
  button-default:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    height: "36px"
    padding: "0 18px"
  button-danger-commit:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.panel}"
    rounded: "{rounded.sm}"
    height: "36px"
    padding: "0 18px"
  panel:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.sm}"
  panel-header:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    height: "36px"
    padding: "4px 12px"
  bay-free:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    typography: "{typography.bay-code}"
    rounded: "{rounded.sm}"
    padding: "8px"
  bay-occupied:
    backgroundColor: "{colors.occupied-slate}"
    textColor: "{colors.occupied-ink}"
    typography: "{typography.bay-code}"
    rounded: "{rounded.sm}"
    padding: "8px"
  bay-transfer:
    backgroundColor: "{colors.transfer-fill}"
    textColor: "{colors.hazard-black}"
    typography: "{typography.bay-code}"
    rounded: "{rounded.sm}"
    padding: "8px"
  readout:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    typography: "{typography.readout-value}"
    padding: "12px 14px 14px"
  meter-segment:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.hairline}"
    height: "14px"
  meter-segment-filled:
    backgroundColor: "{colors.occupied-slate}"
  badge:
    rounded: "{rounded.xs}"
  app-header:
    backgroundColor: "{colors.shell-slate}"
    textColor: "{colors.shell-ink}"
    height: "48px"
  nav-rail:
    backgroundColor: "{colors.panel}"
    width: "208px"
---

<!-- Visual design system for the WMS UI. This file stands in for the Impeccable "DESIGN.md": the root DESIGN.md is the project's system-design document and is deliberately not touched. Sidecar: .impeccable/design.json. Source of truth for values: src/app/tokens.css (--wms-*) and src/app/theme.ts (Mantine scales, cssVariablesResolver). -->

# Design System: Warehouse Management UI

## Overview

**Creative North Star: "The Floor, Marked Out"**

The interface is the warehouse floor seen from above, painted the way a real floor is: grey concrete ground, taped outlines for empty bays, a solid slate mass where a pallet stands, and the shuttle's A1 transfer point fenced in black and yellow hazard tape. State is carried by silhouette and lightness (hollow vs. solid vs. striped), never by a hue per state, so a bay reads at a glance in light mode, dark mode, greyscale and print.

It is an operating tool, dense and ruled rather than decorative. Work areas are flat white panels with a 1px rule and a 36px titled header bar; there are no floating cards and no shadows. Mantine's standard controls stay; the world lends them the palette, the IBM Plex family, tight 2–4px corners and one signature move: the floor-marking bay drawing, reused at chip size in the legend and state tags and as the 24-segment bay meter and single slate occupancy series on the dashboard.

Rejected outright: the red/green status-tile grid and floating KPI cards.

**Key Characteristics:**
- State by silhouette: hollow tape (free), solid slate (occupied), hazard stripes (A1).
- One action colour: cobalt means act or selected.
- Flat ruled panels on concrete ground; no elevation.
- IBM Plex Sans for UI, Condensed 600 for codes, titles and numbers, Mono for identifiers; tabular figures.
- WCAG 2.2 AA everywhere, in both schemes.

## Colors

A cool slate-and-concrete neutral world with one action blue, one reserved hazard yellow and one reserved red. Every value has a light and a dark-scheme token; the `--wms-*` custom properties in `src/app/tokens.css` switch on `[data-mantine-color-scheme='dark']`.

### Primary
- **Cobalt** (`cobalt`; dark scheme `cobalt-dark-scheme`): the only "act / selected" colour. Primary buttons (the Load pallet button), the selected-bay ring, focus outlines, the active pagination page, text selection (28% mix). Mantine `primaryColor` is the `cobalt` scale at shade 6; hover is shade 7 (`cobalt-hover`).

### Secondary
- **Occupied Slate** (`occupied-slate`; dark `occupied-slate-dark-scheme`): the solid mass of an occupied bay, filled bay-meter segments, the occupancy chart's single series, the legend swatch. In dark mode it inverts to a pale slate so that occupied stays the brightest object on the floor. Text on it: `occupied-ink` for the bay code, `occupied-caption` for the pallet number.

### Tertiary
- **Hazard Yellow and Hazard Black** (`hazard-yellow`, `hazard-black`): the 45° stripe frame of the A1 transfer point only, inside a pale `transfer-fill` (dark: `transfer-fill-dark-scheme` with the stripes swapped to yellow/ground). Caption text `transfer-caption` (dark: `transfer-caption-dark-scheme`, code in `transfer-ink-dark-scheme`).
- **Danger Red** (`danger`; dark `danger-dark-scheme`): the filled button that commits a destructive action, and form error text (`--mantine-color-error`; dark `error-text-dark-scheme`). Nothing else.

### Neutral
- **Concrete Ground** (`concrete-ground` / dark): the AppShell main background, the floor everything sits on.
- **Panel White** (`panel` / dark): panels, nav rail, the hollow interior of free bays (dark: free bays are recessed to the ground colour).
- **Rule** (`rule` / dark): 1px panel borders, header-bar dividers, readout dividers, Mantine default border.
- **Ink** (`ink` / dark) and **Muted Ink** (`ink-muted` / dark): body text and dimmed text (Mantine `--mantine-color-dimmed` and `--mantine-color-text` are remapped to these). Placeholder text is `placeholder` (4.8:1).
- **Free Tape** (`free-tape` / dark): the 1.5px outline of a free bay and empty meter segments; non-text, ≥3:1 against the panel. Free-bay captions use `free-caption`.
- **Shell Slate** (`shell-slate` / dark), **Shell Ink**, **Shell Muted**: the 48px header bar and its text.
- **Track** (`track` / dark): empty capacity behind the occupancy bars.

### Named Rules
**The Silhouette Rule.** A bay state is never a hue. Free is a hollow outline, occupied is a solid mass, A1 is striped tape; any new state must be distinguishable in greyscale and must also carry a word or glyph. Colour is never the only cue.

**The One Action Colour Rule.** Cobalt means act or selected and nothing else. Selection is a cobalt ring with a panel-coloured gap (2px panel, then 3px cobalt), so it reads on hollow and solid bays alike.

**The Reserved Hues Rule.** Hazard yellow belongs to A1 alone. Red appears only on the button that commits a destructive action (and error text). Green appears only for system health (the "Live" dot). No other page may borrow these hues for decoration or status.

**The AA Pair Rule.** Every text/background pair is ≥ 4.5:1 and every state border ≥ 3:1, in both schemes; the ratio is written beside each token in `tokens.css`. `cssVariablesResolver` darkens Mantine's stock "light" and "filled" variants theme-wide for this reason; do not remove it, and record the ratio of any new pair next to its token.

## Typography

**Display/Title Font:** IBM Plex Sans Condensed 600 (fallback IBM Plex Sans, system-ui)
**Body Font:** IBM Plex Sans 400/500/600 (fallback system-ui, Segoe UI, Roboto)
**Label/Mono Font:** IBM Plex Mono 400/500 (fallback ui-monospace, Cascadia Mono, Consolas)

All three are self-hosted via `@fontsource` in `src/main.tsx` (Sans 400/500/600, Condensed 600, Mono 400/500). Load no other weights or families.

**Character:** An industrial labelling family: the condensed cut reads like stencilled bay codes and counter readouts, the sans stays plain for operating text, and the mono keeps pallet numbers and barcodes character-aligned.

### Hierarchy
- **Headline** (`headline`): page titles (h1), e.g. "Warehouse map".
- **Title** (`title`): panel header bars; h2 sits at 1rem in the theme but panels set it to 0.9375rem. Modal and drawer titles use Condensed 600 at 1rem.
- **Readout value** (`readout-value`): the dashboard's big numbers, tabular.
- **Bay code** (`bay-code`): A1–E5 inside each bay; 1.125rem at ≤ xs.
- **Label** (`label`): readout labels and the map's A–E / 1–5 axis labels, in muted ink.
- **Body** (`body`): operating text; Mantine `sm` is the working size.
- **Field label** (`field-label`): uppercase, muted, above a value in the location details list.
- **Caption** (`caption`): bay captions ("Free", pallet number), hints and meta lines.
- **Mono** (`mono`): pallet numbers and barcodes wherever they appear (bays, details, tables, activity, oldest-pallet hint).

### Named Rules
**The Condensed Numbers Rule.** Bay codes, titles and counted numbers are Plex Sans Condensed 600; identifiers (pallet numbers, barcodes) are Plex Mono. Tables, badges and anything marked `data-numeric` use tabular figures (`font-variant-numeric: tabular-nums`).

## Layout

- **Shell:** Mantine AppShell. A 48px slate header (brand, theme toggle, account), a 208px nav rail on panel white with a rule border that collapses behind a burger below `sm` (48em), and the main area on concrete ground with 16px padding.
- **Page head:** PageHeader puts the h1 and its live-freshness line on the left and the page's primary action on the right, wrapping on narrow screens, 16px below.
- **Map page:** a 12-column grid with a 16px gutter: map panel 7/12, details panel 5/12 at `md` (62em) and up; stacked below.
- **Bay grid:** a 1.25rem axis column plus five equal square bays, 6px gap, max 40rem wide; at ≤ `xs` (36em) the axis column narrows to 0.875rem, gap 4px and bay padding 5px. Bays are CSS containers: captions shorten by the bay's own width (pallet number keeps its distinguishing tail, "Transfer point" becomes "Transfer", then A1's caption hides), with the full text kept in the accessible name.
- **Dashboard:** a readout strip of four cells (2-up below `md`), then chart + stock panels, then full-width inventory and activity panels.
- **Rhythm:** panels pad 12px; header bars are 36px min with 4px × 12px padding; readouts pad 12/14/14px. Density is deliberately high: tables use 6px vertical cell spacing.

## Elevation & Depth

The system is flat. Panels, cards, readouts and bays have no shadow (`Card` defaults to `shadow: 'none'`). Depth comes from tone instead: panels sit on darker ground, the header is the darkest slab, and in dark mode free bays recess to the ground colour while occupied bays become the brightest object. The only `box-shadow`s in the system are rings: the cobalt selection ring with a panel gap, and a 1px ink hover ring on bays. Overlays (modal, menu, drawer, toasts) keep Mantine's stock overlay treatment.

### Shadow Vocabulary
- **Selection ring** (`box-shadow: 0 0 0 2px var(--wms-panel), 0 0 0 5px var(--wms-select)`): the selected bay.
- **Hover ring** (`box-shadow: 0 0 0 1px var(--wms-ink)`): a hovered, unselected bay.

### Named Rules
**The No-Lift Rule.** Nothing rests on a shadow. A surface is separated by a 1px rule and a tone step; shadows exist only as state rings.

## Shapes

Tight, machined corners: 2px for badges and the avatar (`xs`), 3px default for buttons, inputs, cards and bays (`sm`), 4px for modals and drawers (`md`), 1px for meter segments and chart bars. Mantine's `lg` (6px) and `xl` (8px) exist in the theme but are not used by the world. Borders are 1px rules on panels, 1.5px tape on free bays, and a 5px (4px at ≤ xs) striped border-box on A1; the legend swatch draws the same frame at 3px. The bay is a square (`aspect-ratio: 1`), and its drawing is reused at 1rem chip size.

## Components

### Buttons
Mantine buttons at 36px with the 3px corner; quiet and confident.
- **Primary:** cobalt fill, white text (Load pallet, Load pallet here). Hover steps to shade 7.
- **Default:** panel fill, 1px rule border, ink text. Used for Cancel and for the non-committing "Unload to A1" in the details panel.
- **Committing destructive:** the danger fill appears only on the final button inside a confirmation (Unload to A1, Remove access).
- **Focus:** Mantine's focus ring in cobalt.

### Confirmation (ConfirmActionPanel / ConfirmActionModal)
Every consequential action passes through an explicit confirmation: the consequence, any error as an inline alert, then Cancel (default) and the committing button, right-aligned. **Focus starts on Cancel**, so a stray Enter or a barcode scanner's trailing Enter cannot commit unseen. The same panel renders inside the mobile details drawer.

### Chips / Badges / State tags
- **Badge:** 2px corner, sentence case, weight 600, tabular figures, the darkened "light" variant (e.g. slate "Stored" in the inventory).
- **State tag / swatch:** the bay drawn at 1rem beside its name in 600 weight; it is never shown without the word.

### Cards / Containers (Panel)
- **Corner Style:** 3px.
- **Background:** panel white on concrete ground.
- **Shadow Strategy:** none (see Elevation & Depth).
- **Border:** 1px rule; the header bar is divided from the body by another 1px rule.
- **Internal Padding:** 12px body; header bar 36px min, title left, counts/toggles/filters right.

### Inputs / Fields
Mantine inputs at 3px radius with the rule border; placeholder in `placeholder`, error text in danger. Segmented controls (Chart/Table, In stock/Unloaded/All) sit in panel header bars at `xs` size.

### Navigation
A 208px rail of NavLinks, 18px Tabler icons, label weight 500; the active item takes the slate "light" tint. Below `sm` the rail becomes a burger-toggled overlay. The 48px slate header carries the brand in Condensed 600 and a 28px slate avatar with a 2px corner.

### Floor-marking bay (signature)
A square, clickable bay: Condensed bay code top-left, a 16px state glyph top-right (pallet box for occupied, transfer arrows for A1), caption at the bottom (free: "Free"; occupied: pallet number in mono 500; A1: "Transfer point"). Hover adds the 1px ink ring; selection the cobalt ring with a panel gap; keyboard focus a 3px cobalt outline offset 2px. Transitions are 120ms ease-out on box-shadow and border, removed under `prefers-reduced-motion`.

### Readout strip and bay meter (dashboard)
One panel split by 1px rules into four readouts (label in Condensed muted, value in `readout-value`, a muted hint) instead of four floating KPI cards. The Occupied readout carries a 24-segment bay meter, one segment per storage bay, drawn in the map's own marking: hollow tape for free, solid slate for occupied, 2px gaps, max 18rem.

### Occupancy chart
A stacked bar per day on a fixed 0–24 capacity axis: one measured series in occupied slate, the remainder drawn as empty track, 1px bar radius, y-grid only. A Chart/Table toggle gives the same data as a table.

## Do's and Don'ts

### Do:
- **Do** draw any bay state with the floor-marking vocabulary (hollow tape, solid slate, hazard frame) and pair it with a word or glyph.
- **Do** use cobalt only for act and selected; draw selection as the ring with a panel-coloured gap (2px + 3px).
- **Do** keep every text pair ≥ 4.5:1 and state borders ≥ 3:1 in both schemes, and write the ratio next to any new token in `tokens.css`.
- **Do** put work in Panels: 1px rule, 36px header bar, 12px body, 2–4px corners.
- **Do** set bay codes, titles and counts in Plex Sans Condensed 600, pallet numbers and barcodes in Plex Mono, and numbers in tabular figures.
- **Do** route destructive actions through ConfirmActionPanel with focus on Cancel.
- **Do** add a dark-scheme value for every new `--wms-*` token.

### Don't:
- **Don't** give a state its own hue, and don't build a red/green status-tile grid.
- **Don't** use hazard yellow anywhere but the A1 transfer point.
- **Don't** use red except on the button that commits a destructive action (and error text); don't use green except for system health.
- **Don't** put shadows on cards, panels or readouts, and don't use floating KPI cards.
- **Don't** use corners larger than 4px on product surfaces.
- **Don't** load fonts beyond the self-hosted IBM Plex weights, or fall back to a system display face for titles.
- **Don't** remove the `cssVariablesResolver` contrast overrides.
