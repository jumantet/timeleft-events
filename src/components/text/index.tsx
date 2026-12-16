import { Text as RNText, type TextProps as RNTextProps } from "react-native";

import { colors, typography, type TypographyVariant } from "@/theme";

export type TextProps = RNTextProps & {
  variant?: TypographyVariant;
  color?: string;
};

/** Text in one of the type scale's styles. Defaults to `body` in the primary text color. */
export function Text({
  variant = "body",
  color = colors.text.primary,
  style,
  ...props
}: TextProps) {
  return <RNText style={[typography[variant], { color }, style]} {...props} />;
}
