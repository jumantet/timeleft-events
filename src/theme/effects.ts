import type { ViewStyle } from "react-native";

/**
 * Shadows and gradients as CSS strings: React Native 0.88 draws `boxShadow` and `backgroundImage`
 * on iOS, Android and the web, with no extra library.
 */
export const shadows = {
  /** Cards on the sand background: never a hard border. */
  card: { boxShadow: "0px 2px 12px rgba(0, 0, 0, 0.05)" },
  /** Action dock, toast. */
  floating: { boxShadow: "0px 8px 24px rgba(0, 0, 0, 0.10)" },
} as const satisfies Record<string, ViewStyle>;

export const gradients = {
  /** Badges, highlighted card border, countdown pill border, progress bar. */
  brand: {
    backgroundImage: "linear-gradient(90deg, #FA7820 0%, #FF80B8 100%)",
  },
  /** Every primary call to action. */
  primaryButton: {
    backgroundImage:
      "linear-gradient(90deg, #4C4B49 0%, #111111 35%, #111111 100%)",
  },
  /** Over the top of a list, under what stays above it: rows fade out as they scroll by. */
  scrollEdge: {
    backgroundImage:
      "linear-gradient(180deg, #F8F5EE 0%, rgba(248, 245, 238, 0.85) 40%, rgba(248, 245, 238, 0) 100%)",
  },
  /** Event detail background. */
  eventAmbient: {
    backgroundImage:
      "linear-gradient(180deg, #FBF2ED 0%, #FCE1D8 45%, #F2E7E1 100%)",
  },
  /** Ice-breaker game background. */
  gameAmbient: {
    backgroundImage:
      "radial-gradient(circle at 50% 45%, #FDE2F1 0%, #FBEEE6 75%)",
  },
  /** "You're all booked!" background. */
  celebration: {
    backgroundImage: "linear-gradient(180deg, #EEE1D0 0%, #F0E1CE 100%)",
  },
} as const satisfies Record<string, ViewStyle>;
