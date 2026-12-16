/** Spacing on a 4 pt grid. */
export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  "3xl": 32,
  "4xl": 40,
  "5xl": 48,
  "6xl": 64,
} as const;

/** Recurring layout distances. */
export const layout = {
  screenPadding: spacing.md,
  cardGap: spacing.md,
  cardPadding: spacing.lg,
  sectionGap: spacing["3xl"],
} as const;

export const radius = {
  /** Inputs inside cards, badges. */
  sm: 8,
  /** Icon tiles, toast. */
  md: 14,
  /** Cards, event images. */
  lg: 20,
  /** Bottom sheets, floating action dock. */
  xl: 28,
  /** Buttons, chips, pills. */
  full: 999,
} as const;

export const sizes = {
  button: 52,
  input: 52,
  chip: 28,
  iconTile: 56,
  /** The round → arrow on event rows. */
  roundButtonSmall: 32,
  /** Header buttons (notifications). */
  roundButton: 40,
  tabBar: 56,
  toast: 48,
} as const;

export const borderWidth = {
  hairline: 1,
  /** Selected option, gradient borders. */
  emphasis: 1.5,
} as const;

/** Lucide icons. */
export const iconSize = {
  sm: 16,
  md: 20,
  lg: 24,
  xl: 28,
} as const;

export const iconStrokeWidth = 1.75;
