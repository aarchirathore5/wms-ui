---
name: Warehouse Management UI
description: Floor-marking world for a shuttle warehouse. Bays read like taped floor markings (green free, red occupied, hazard-striped A1) on concrete-grey ground with ruled white panels.
colors:
  cobalt: "#2563d6"
  cobalt-hover: "#1a5cc4"
  cobalt-dark-scheme: "#5b9bff"
  free-fill: "#ebfbee"
  free-fill-dark-scheme: "#15301e"
  free-border: "#2f9e44"
  free-border-dark-scheme: "#40c057"
  free-ink: "#1b5e2b"
  free-ink-dark-scheme: "#8ce99a"
  free-caption: "#226b34"
  free-caption-dark-scheme: "#b2f2bb"
  free-series: "#2f9e44"
  free-series-dark-scheme: "#51cf66"
  occupied-fill: "#fff0f0"
  occupied-fill-dark-scheme: "#3a1a1c"
  occupied-border: "#e03131"
  occupied-border-dark-scheme: "#fa5252"
  occupied-ink: "#a51d1d"
  occupied-ink-dark-scheme: "#ffa8a8"
  occupied-caption: "#a51d1d"
  occupied-caption-dark-scheme: "#ffc9c9"
  occupied-series: "#e03131"
  occupied-series-dark-scheme: "#ff6b6b"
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
    backgroundColor: "{colors.free-fill}"
    textColor: "{colors.free-ink}"
    typography: "{typography.bay-code}"
    rounded: "{rounded.sm}"
    padding: "8px"
  bay-occupied:
    backgroundColor: "{colors.occupied-fill}"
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
    backgroundColor: "{colors.free-fill}"
    rounded: "{rounded.hairline}"
    height: "14px"
  meter-segment-filled:
    backgroundColor: "{colors.occupied-series}"
  badge:
    rounded: "{rounded.xs}"
  state-swatch:
    size: "1.25rem"
    rounded: "{rounded.sm}"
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

The interface is the warehouse floor seen from above, painted the way a real floor is: grey concrete ground, each bay a taped square, and the shuttle's A1 transfer point fenced in black and yellow hazard tape. As the brief mandates, a free bay is a green tint with a green tape edge and an occupied bay is a red tint with a red tape edge. Each bay also carries an icon (a check for free, a pallet box for occupied, exchange arrows for A1) and a caption ("Free", the pallet number, "Transfer point"). Colour is never the only cue, so a bay still reads in greyscale and print.

It is an operating tool, dense and ruled rather than decorative. Work areas are flat white panels with a 1px rule and a 36px titled header bar; there are no floating cards and no shadows. Mantine's standard controls stay; the world lends them the palette, the IBM Plex family, tight 2–4px corners and one signature move: the floor-marking bay drawing. It is reused at chip size, with its icon, in the legend and state tags, and carried onto the dashboard as the 24-segment bay meter and the stacked red/green occupancy chart.

Rejected outright: floating KPI cards, and any state shown by colour alone.

**Key Characteristics:**
- State by tint, icon and caption: green tint, check and "Free"; red tint, pallet box and pallet number; hazard stripes, exchange arrows and "Transfer point".
- One action colour: cobalt means act or selected.
- Flat ruled panels on concrete ground; no elevation.
- IBM Plex Sans for UI, Condensed 600 for codes, titles and numbers, Mono for identifiers; tabular figures.
- WCAG 2.2 AA everywhere, in both schemes.

## Colors

A cool slate-and-concrete neutral world with one action blue, a green/red pair for bay state, one reserved hazard yellow and one solid destructive red. Every value has a light and a dark-scheme token; the `--wms-*` custom properties in `src/app/tokens.css` switch on `[data-mantine-color-scheme='dark']`.

### Primary
- **Cobalt** (`cobalt`; dark scheme `cobalt-dark-scheme`): the only "act / selected" colour. Primary buttons (the Load pallet button), the selected-bay ring, focus outlines, the active pagination page, text selection (28% mix). Mantine `primaryColor` is the `cobalt` scale at shade 6; hover is shade 7 (`cobalt-hover`).

### Secondary
The brief mandates these state colours. The light scheme uses light tints with dark text; the dark scheme uses deep tints with pale text. The ratios below were measured from computed styles, and each one is also written beside its token in `tokens.css`.
- **Free Green** (`free-fill`, `free-border`, `free-ink`, `free-caption`, `free-series`, each with a `-dark-scheme` value) is used for:
  - the free bay: its tint, its 1.5px tape edge, its bay code and its "Free" caption;
  - the legend and state-tag swatch;
  - empty bay-meter segments (the tint with a green border);
  - the chart's Free series.

  Contrast:

  | Pair | Light | Dark |
  |---|---|---|
  | Code on fill | 7.29:1 | 9.66:1 |
  | Caption on fill | 6.08:1 | 11.07:1 |
  | Border against panel | 3.45:1 | 6.77:1 |
  | Series against panel | 3.45:1 | 7.97:1 |
- **Occupied Red** (`occupied-fill`, `occupied-border`, `occupied-ink`, `occupied-caption`, `occupied-series`, each with a `-dark-scheme` value) is used for:
  - the occupied bay: its tint, its 1.5px tape edge, its bay code and its mono pallet-number caption;
  - the legend and state-tag swatch;
  - filled bay-meter segments (solid series red);
  - the chart's Occupied series;
  - the "Stored" badge in the inventory (Mantine red, darkened light variant).

  Contrast:

  | Pair | Light | Dark |
  |---|---|---|
  | Code on fill | 6.79:1 | 8.49:1 |
  | Caption on fill | 6.79:1 | 10.75:1 |
  | Border against panel | 4.51:1 | 4.87:1 |
  | Series against panel | 4.51:1 | 5.76:1 |

### Tertiary
- **Hazard Yellow and Hazard Black** (`hazard-yellow`, `hazard-black`): the 45° stripe frame of the A1 transfer point only, inside a pale `transfer-fill` (dark: `transfer-fill-dark-scheme` with the stripes swapped to yellow/ground). Caption text `transfer-caption` (dark: `transfer-caption-dark-scheme`, code in `transfer-ink-dark-scheme`).
- **Danger Red** (`danger`; dark `danger-dark-scheme`) is a solid fill. It appears only on the button that commits a destructive action inside a confirm step, and as form error text (`--mantine-color-error`; dark `error-text-dark-scheme`). Three things keep it distinct from the occupied tint: it is solid, it carries white lettering, and it sits behind a confirmation.

### Neutral
- **Concrete Ground** (`concrete-ground` / dark): the AppShell main background, the floor everything sits on.
- **Panel White** (`panel` / dark): panels and the nav rail. It also draws the 1px stroke between the stacked chart segments and the gap inside the selection ring.
- **Rule** (`rule` / dark): 1px panel borders, header-bar dividers, readout dividers, Mantine default border.
- **Ink** (`ink` / dark) and **Muted Ink** (`ink-muted` / dark): body text and dimmed text (Mantine `--mantine-color-dimmed` and `--mantine-color-text` are remapped to these). Placeholder text is `placeholder` (4.8:1).
- **Shell Slate** (`shell-slate` / dark), **Shell Ink**, **Shell Muted**: the 48px header bar and its text. Slate is now only the shell colour (the header, the avatar and the active nav tint). It no longer marks any bay state.
- **Track** (`track` / dark): a neutral token still defined in `tokens.css`. The shipped chart and meter no longer use it; they draw free capacity in the free series.

### Named Rules
**The Tint, Icon and Caption Rule.** A bay state is shown three ways at once: a green or red tint, its icon and its caption.
- Free: green tint, a check and "Free".
- Occupied: red tint, a pallet box and the pallet number.
- A1: hazard stripes, exchange arrows and "Transfer point".

Every swatch, tag, legend entry and chart series has its name in words beside it. Colour is never the only cue.

**The One Action Colour Rule.** Cobalt means act or selected and nothing else. Selection is a cobalt ring with a panel-coloured gap (2px panel, then 3px cobalt), so it reads on green, red and striped bays alike.

**The Reserved Hues Rule.** Each reserved hue has one meaning:
- **Hazard yellow** belongs to A1 alone.
- **Green** means free. Green success toasts and the teal "Live" and active dots fit this meaning, so they no longer conflict.
- **Red tints** mean occupied or stored.
- **The destructive action** is not a tint. It is a solid `danger` fill, used only on the committing button of a confirm step, so it stays distinct from the occupied tint.

No page uses these hues for decoration.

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

The system is flat. Panels, cards, readouts and bays have no shadow (`Card` defaults to `shadow: 'none'`). Depth comes from tone instead: panels sit on darker ground, the header is the darkest slab, and in dark mode the bay tints deepen while their tape edges and captions brighten. The only `box-shadow`s in the system are rings: the cobalt selection ring with a panel gap, and a 1px ink hover ring on bays. Overlays (modal, menu, drawer, toasts) keep Mantine's stock overlay treatment.

### Shadow Vocabulary
- **Selection ring** (`box-shadow: 0 0 0 2px var(--wms-panel), 0 0 0 5px var(--wms-select)`): the selected bay.
- **Hover ring** (`box-shadow: 0 0 0 1px var(--wms-ink)`): a hovered, unselected bay.

### Named Rules
**The No-Lift Rule.** Nothing rests on a shadow. A surface is separated by a 1px rule and a tone step; shadows exist only as state rings.

## Shapes

Tight, machined corners: 2px for badges and the avatar (`xs`), 3px default for buttons, inputs, cards and bays (`sm`), 4px for modals and drawers (`md`), 1px for meter segments and chart bars. Mantine's `lg` (6px) and `xl` (8px) exist in the theme but are not used by the world. Borders:
- 1px rules on panels.
- 1.5px green or red tape on free and occupied bays.
- A 5px striped border-box on A1 (4px at ≤ xs).

The bay is a square (`aspect-ratio: 1`). Its drawing is reused as a 1.25rem swatch with a 1px edge (a 3px striped frame for A1). The swatch holds the state icon at 12px (10px for A1).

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
- **Badge:** 2px corner, sentence case, weight 600, tabular figures, the darkened "light" variant. Example: the red-light "Stored" badge in the inventory, which matches the occupied state.
- **State tag / swatch:** the bay drawn at 1.25rem with its state icon inside, beside its name in 600 weight. It is never shown without the word. The map legend lists Free, Occupied and "Transfer point (A1)", each followed by a muted hint.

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
A square, clickable bay with three parts:
- **Bay code:** Condensed, top-left.
- **State icon:** top-right, 18px (14px at ≤ xs). A circle-check for free, a pallet box for occupied, exchange arrows for A1.
- **Caption:** at the bottom. "Free" for free, the pallet number in mono 500 for occupied, "Transfer point" for A1.

Free bays use the green tint with green tape; occupied bays use the red tint with red tape. Hover adds the 1px ink ring; selection the cobalt ring with a panel gap; keyboard focus a 3px cobalt outline offset 2px. Transitions are 120ms ease-out on box-shadow and border, removed under `prefers-reduced-motion`.

### Readout strip and bay meter (dashboard)
One panel split by 1px rules into four readouts (label in Condensed muted, value in `readout-value`, a muted hint) instead of four floating KPI cards. The Occupied readout carries a 24-segment bay meter, one segment per storage bay, in the map's colours:
- Free segments: the green tint with a green border.
- Occupied segments: solid occupied-series red.
- Segments are 14px tall with 2px gaps; the meter is at most 18rem wide.

### Occupancy chart
A stacked bar per day on a fixed 0–24 capacity axis:
- Occupied is drawn in the occupied-series red, Free in the free-series green.
- A legend at the top names both series.
- A 1px panel-coloured stroke separates the two segments of each bar.
- Bars have a 1px radius; only the y-grid is drawn.

The Chart/Table toggle stays and shows the same data as a table.

## Do's and Don'ts

### Do:
- **Do** draw every bay state as tint + icon + caption: green tint, check and "Free"; red tint, pallet box and pallet number; hazard frame, exchange arrows and "Transfer point".
- **Do** use cobalt only for act and selected; draw selection as the ring with a panel-coloured gap (2px + 3px).
- **Do** take state colours only from the `--wms-free-*` and `--wms-occupied-*` tokens (fill, border, ink, caption, series), so the map, legend, meter and chart agree.
- **Do** keep every text pair ≥ 4.5:1 and state borders ≥ 3:1 in both schemes, and write the ratio next to any new token in `tokens.css`.
- **Do** put work in Panels: 1px rule, 36px header bar, 12px body, 2–4px corners.
- **Do** set bay codes, titles and counts in Plex Sans Condensed 600, pallet numbers and barcodes in Plex Mono, and numbers in tabular figures.
- **Do** route destructive actions through ConfirmActionPanel with focus on Cancel.
- **Do** add a dark-scheme value for every new `--wms-*` token.

### Don't:
- **Don't** let colour be the only cue: every swatch, series and bay needs its icon or word.
- **Don't** use hazard yellow anywhere but the A1 transfer point.
- **Don't** use green or red for anything except bay state, green success and health signals, and red error text.
- **Don't** let a destructive action look like the occupied tint. It is a solid `danger` fill behind a confirm step.
- **Don't** put shadows on cards, panels or readouts, and don't use floating KPI cards.
- **Don't** use corners larger than 4px on product surfaces.
- **Don't** load fonts beyond the self-hosted IBM Plex weights, or fall back to a system display face for titles.
- **Don't** remove the `cssVariablesResolver` contrast overrides.
