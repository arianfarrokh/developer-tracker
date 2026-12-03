/** Concrete color values for controls that require hex input. */

export const colors = {
  background: {
    main: "#0c0c0c",
    surface: "#171717",
    input: "#383838",
    muted: "#202020",
  },

  text: {
    primary: "#ededed",
    secondary: "#a3a3a3",
    muted: "#898989",
  },

  primary: {
    DEFAULT: "#e8e8e8",
    dark: "#bdbdbd",
    deep: "#383838",
    indigo: "#898989",
  },

  accent: {
    green: "#7cc6a0",
    orange: "#d9b469",
    pink: "#eb8290",
    blue: "#77bed0",
  },

  border: {
    DEFAULT: "#2b2b2b",
    subtle: "#383838",
  },

  chart: {
    purple: "#e8e8e8",
    green: "#7cc6a0",
    cyan: "#77bed0",
    orange: "#d9b469",
    pink: "#eb8290",
  },

  glow: {
    primary: "rgba(232, 232, 232, 0.15)",
    green: "rgba(124, 198, 160, 0.25)",
    pink: "rgba(235, 130, 144, 0.25)",
  },
} as const;

/** Semantic status colors aligned with UI tags and badges */
export const statusColors = {
  success: colors.accent.green,
  warning: colors.accent.orange,
  danger: colors.accent.pink,
  info: colors.accent.blue,
} as const;

/**
 * CSS custom property names — use with getComputedStyle or inline styles.
 * Example: `var(${cssVars.primary})`
 */
export const cssVars = {
  background: "--background",
  foreground: "--foreground",
  card: "--card",
  cardForeground: "--card-foreground",
  popover: "--popover",
  popoverForeground: "--popover-foreground",
  primary: "--primary",
  primaryForeground: "--primary-foreground",
  secondary: "--secondary",
  secondaryForeground: "--secondary-foreground",
  muted: "--muted",
  mutedForeground: "--muted-foreground",
  accent: "--accent",
  accentForeground: "--accent-foreground",
  destructive: "--destructive",
  border: "--border",
  input: "--input",
  ring: "--ring",
  success: "--success",
  warning: "--warning",
  info: "--info",
  chart1: "--chart-1",
  chart2: "--chart-2",
  chart3: "--chart-3",
  chart4: "--chart-4",
  chart5: "--chart-5",
  sidebar: "--sidebar",
  sidebarForeground: "--sidebar-foreground",
  sidebarPrimary: "--sidebar-primary",
  sidebarPrimaryForeground: "--sidebar-primary-foreground",
  sidebarAccent: "--sidebar-accent",
  sidebarAccentForeground: "--sidebar-accent-foreground",
  sidebarBorder: "--sidebar-border",
  sidebarRing: "--sidebar-ring",
} as const;

export type ColorPalette = typeof colors;
export type StatusColor = keyof typeof statusColors;
