import { Figtree_400Regular } from "@expo-google-fonts/figtree/400Regular";
import { Figtree_500Medium } from "@expo-google-fonts/figtree/500Medium";
import { Figtree_600SemiBold } from "@expo-google-fonts/figtree/600SemiBold";
import { Newsreader_400Regular } from "@expo-google-fonts/newsreader/400Regular";
import { Newsreader_700Bold } from "@expo-google-fonts/newsreader/700Bold";
import type { TextStyle } from "react-native";

/**
 * Fonts loaded at runtime by the root layout, so they work the same on iOS, Android and the web.
 * Each weight is its own family: never set `fontWeight` with these, Android would ignore the face.
 * Free stand-ins for Timeleft's fonts: Newsreader (serif) and Figtree (sans).
 */
export const fontAssets = {
  Figtree_400Regular,
  Figtree_500Medium,
  Figtree_600SemiBold,
  Newsreader_400Regular,
  Newsreader_700Bold,
};

export const fonts = {
  sansRegular: "Figtree_400Regular",
  sansMedium: "Figtree_500Medium",
  sansSemiBold: "Figtree_600SemiBold",
  serifRegular: "Newsreader_400Regular",
  serifBold: "Newsreader_700Bold",
} as const satisfies Record<string, keyof typeof fontAssets>;

const style = (
  fontFamily: string,
  fontSize: number,
  lineHeight: number,
): TextStyle => ({
  fontFamily,
  fontSize,
  lineHeight,
});

/** The type scale. Serif for big moments, sans for everything else. */
export const typography = {
  /** "You're all booked!" */
  displayXL: style(fonts.serifBold, 40, 44),
  /** Event title, paywall title. */
  displayL: style(fonts.serifRegular, 34, 40),
  /** City header, game question. */
  displayM: style(fonts.serifRegular, 30, 36),
  /** Onboarding question, "Create your account". */
  titleL: style(fonts.sansSemiBold, 26, 32),
  /** Section header: "All events", "Restaurant". */
  titleM: style(fonts.sansSemiBold, 22, 28),
  /** Card title: "Wednesday, July 29". */
  titleS: style(fonts.sansSemiBold, 17, 22),
  /** Navigation bar title. */
  nav: style(fonts.sansSemiBold, 16, 20),
  body: style(fonts.sansRegular, 16, 22),
  /** Button labels. */
  bodyStrong: style(fonts.sansSemiBold, 16, 22),
  /** Meta: date, place. */
  callout: style(fonts.sansRegular, 15, 20),
  /** Times, "This week". */
  caption: style(fonts.sansRegular, 13, 16),
  /** Chips, badges. */
  label: style(fonts.sansMedium, 13, 16),
  /** Tab bar labels. */
  tab: style(fonts.sansMedium, 11, 13),
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;
