import {
  type CSSVariablesResolver,
  type MantineColorsTuple,
  createTheme,
  DEFAULT_THEME,
} from '@mantine/core';

/**
 * Floor-marking world. Per the brief, free bays are green-tinted and occupied
 * bays red-tinted, each with an icon and a caption so colour is never the only
 * cue; the shuttle's transfer point A1 is taped in hazard stripes. Cobalt means
 * "act / selected". Destructive actions stay distinct from the occupied tint:
 * a solid `danger` fill, only on the committing button of a confirm step.
 * Slate is the shell colour. State tokens (`--wms-*`) live in `tokens.css`;
 * this file maps the world onto Mantine's components.
 */
const cobalt: MantineColorsTuple = [
  '#eef3fd', '#d9e4fa', '#b3c9f4', '#8aacee', '#5f8de6',
  '#3f75df', '#2563d6', '#1a5cc4', '#164ea6', '#123f87',
];
const slate: MantineColorsTuple = [
  '#f1f4f8', '#e6ecf3', '#c8d3e0', '#a9b8ca', '#8696ab',
  '#5e7089', '#40536d', '#2f4259', '#24364d', '#1b2430',
];
const hazard: MantineColorsTuple = [
  '#fffbea', '#fff0b8', '#ffe58a', '#ffd84d', '#facd24',
  '#f5c400', '#d9ac00', '#b08b00', '#7a6000', '#5c4400',
];
const danger: MantineColorsTuple = [
  '#fdecea', '#fad4cf', '#f2a79e', '#e97a6d', '#df5446',
  '#d43a2b', '#c42b1c', '#a31e12', '#86180e', '#6a120a',
];
// Cool neutral darks (Mantine reads dark[0] text, dark[2] dimmed, dark[4] borders,
// dark[6] raised surfaces, dark[7] body).
const dark: MantineColorsTuple = [
  '#e8ecf1', '#c5ccd5', '#a5afbc', '#8a94a3', '#4a525d',
  '#2c323a', '#1e2227', '#15181c', '#101317', '#0b0d10',
];

const WORLD_COLORS = new Set(['cobalt', 'slate', 'hazard', 'danger', 'dark']);
const DEFAULT_COLOR_NAMES = Object.keys(DEFAULT_THEME.colors).filter((name) => !WORLD_COLORS.has(name));

/**
 * Mantine's stock "light" badges and "filled" buttons put shade 6 text on a 10%
 * tint, or white on shade 6, which fails WCAG AA for most hues. Darken them
 * theme-wide so every page (Users, Shuttle…) inherits passing contrast.
 */
const cssVariablesResolver: CSSVariablesResolver = () => {
  const light: Record<string, string> = {
    '--mantine-color-dimmed': '#5b6573',
    '--mantine-color-default-border': '#d5dae0',
    '--mantine-color-text': '#1b2430',
    '--mantine-color-placeholder': '#6b7480', // 4.8:1 on white (stock gray-5 was 2.1:1)
    '--mantine-color-error': 'var(--mantine-color-danger-6)', // 5.7:1 (stock red-6 was 3.3:1)
    '--mantine-color-gray-filled': 'var(--mantine-color-gray-7)',
  };
  for (const name of DEFAULT_COLOR_NAMES) {
    if (name === 'gray') continue;
    light[`--mantine-color-${name}-light-color`] = `color-mix(in srgb, var(--mantine-color-${name}-9) 75%, black)`;
    light[`--mantine-color-${name}-filled`] = `color-mix(in srgb, var(--mantine-color-${name}-9) 85%, black)`;
    light[`--mantine-color-${name}-filled-hover`] = `color-mix(in srgb, var(--mantine-color-${name}-9) 70%, black)`;
  }
  light['--mantine-color-slate-light-color'] = 'var(--mantine-color-slate-8)';
  light['--mantine-color-cobalt-light-color'] = 'var(--mantine-color-cobalt-8)';
  light['--mantine-color-danger-light-color'] = 'var(--mantine-color-danger-7)';
  light['--mantine-color-hazard-light-color'] = 'var(--mantine-color-hazard-9)';
  return {
    variables: {},
    light,
    dark: {
      '--mantine-color-default-border': '#343b45',
      '--mantine-color-cobalt-filled': 'var(--mantine-color-cobalt-6)',
      '--mantine-color-danger-filled': '#c93a30',
      '--mantine-color-error': '#ff8f85', // 6.5:1 on the dark panel
      '--mantine-color-gray-filled': 'var(--mantine-color-dark-4)',
    },
  };
};

export { cssVariablesResolver };

export const theme = createTheme({
  colors: { cobalt, slate, hazard, danger, dark },
  primaryColor: 'cobalt',
  primaryShade: 6,
  defaultRadius: 'sm',
  radius: { xs: '2px', sm: '3px', md: '4px', lg: '6px', xl: '8px' },
  fontFamily: '"IBM Plex Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  fontFamilyMonospace: '"IBM Plex Mono", ui-monospace, "Cascadia Mono", Consolas, monospace',
  headings: {
    fontFamily: '"IBM Plex Sans Condensed", "IBM Plex Sans", system-ui, sans-serif',
    fontWeight: '600',
    sizes: {
      h1: { fontSize: '1.375rem', lineHeight: '1.2' },
      h2: { fontSize: '1rem', lineHeight: '1.25' },
      h3: { fontSize: '0.9375rem', lineHeight: '1.3' },
      h4: { fontSize: '0.875rem', lineHeight: '1.3' },
    },
  },
  cursorType: 'pointer',
  components: {
    Card: {
      defaultProps: { withBorder: true, radius: 'sm', shadow: 'none' },
      styles: { root: { backgroundColor: 'var(--wms-panel)', borderColor: 'var(--wms-rule)' } },
    },
    Badge: {
      defaultProps: { radius: 'xs' },
      styles: { root: { textTransform: 'none', letterSpacing: 0, fontWeight: 600 } },
    },
    Table: {
      defaultProps: { verticalSpacing: 6, horizontalSpacing: 'sm' },
    },
    NavLink: {
      defaultProps: { color: 'slate' },
      styles: { label: { fontWeight: 500 } },
    },
    Modal: {
      defaultProps: { radius: 'md' },
      styles: { title: { fontFamily: 'var(--wms-font-condensed)', fontWeight: 600, fontSize: '1rem' } },
    },
    Drawer: {
      defaultProps: { radius: 'md' },
      styles: { title: { fontFamily: 'var(--wms-font-condensed)', fontWeight: 600, fontSize: '1rem' } },
    },
  },
});
