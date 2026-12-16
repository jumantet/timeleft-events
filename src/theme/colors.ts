/**
 * Color tokens. Values sampled from Timeleft's iOS screens (docs/design-system.md).
 * Components use `colors` (semantic) and `categoryColors`; `palette` is for defining tokens only.
 */
export const palette = {
  white: "#FFFFFF",
  black: "#000000",

  sand50: "#FFFFFF",
  sand100: "#FAF9F4",
  sand200: "#F8F5EE",
  sand300: "#F1E8DF",
  sand400: "#ECE5DD",
  sand500: "#DFD8CE",
  sand600: "#B2ADA7",

  ink300: "#928B85",
  ink400: "#85807A",
  ink500: "#575556",
  ink900: "#111111",
  ink1000: "#000000",

  orange100: "#FEEAE1",
  orange500: "#FF7500",
  pink400: "#FF80B8",
  green100: "#D5F7DE",
  green200: "#B4EEC8",
  green500: "#00BC7C",
  green900: "#002103",
  blue100: "#DFF0FF",
  blue500: "#07B5F4",
  violet100: "#EBE9FF",
  violet500: "#907FFF",
  red500: "#E60700",
} as const;

export const colors = {
  background: {
    app: palette.sand200,
    card: palette.sand50,
    chip: palette.sand300,
    callout: palette.sand100,
    disabled: palette.sand600,
    inverse: palette.ink900,
    scrim: "rgba(0, 0, 0, 0.5)",
  },
  text: {
    primary: palette.ink1000,
    secondary: palette.ink500,
    tertiary: palette.ink400,
    disabled: palette.ink300,
    inverse: palette.white,
    accent: palette.orange500,
    link: palette.blue500,
    destructive: palette.red500,
  },
  icon: {
    primary: palette.ink900,
    secondary: palette.ink500,
    inverse: palette.white,
  },
  border: {
    subtle: palette.sand400,
    default: palette.sand500,
    selected: palette.ink900,
  },
  action: {
    primary: palette.ink900,
    disabled: palette.sand600,
  },
  feedback: {
    successBackground: palette.green100,
    success: palette.green500,
    badgeBackground: palette.green200,
    badgeText: palette.green900,
  },
} as const;

export type EventCategory = "dinner" | "drinks" | "run" | "coffee";

/** Each event category is an icon color on a pale tile. */
export const categoryColors: Record<
  EventCategory,
  { icon: string; tile: string }
> = {
  dinner: { icon: palette.orange500, tile: palette.orange100 },
  drinks: { icon: palette.green500, tile: palette.green100 },
  run: { icon: palette.blue500, tile: palette.blue100 },
  coffee: { icon: palette.violet500, tile: palette.violet100 },
};
