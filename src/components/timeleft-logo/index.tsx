import { Image } from "expo-image";

/** The logo's proportions (815 × 231), from the brand SVG. */
const ASPECT_RATIO = 815 / 231;

const LOGO = require("../../../assets/images/timeleft-logo.svg");

export type TimeleftLogoProps = {
  /** In points; the width follows. */
  height?: number;
};

/**
 * The Timeleft wordmark, in its brand black (the theme's primary text color). Not tinted:
 * `tintColor` rasterizes SVGs on iOS. Labelled "Timeleft" for screen readers.
 */
export function TimeleftLogo({ height = 24 }: TimeleftLogoProps) {
  return (
    <Image
      source={LOGO}
      style={{ width: height * ASPECT_RATIO, height }}
      contentFit="contain"
      accessible
      accessibilityRole="image"
      accessibilityLabel="Timeleft"
    />
  );
}
