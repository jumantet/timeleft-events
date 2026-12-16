import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { colors, gradients, radius } from "@/theme";

export type ProgressBarProps = {
  /** Between 0 and 1; values outside are clamped. */
  value: number;
  style?: StyleProp<ViewStyle>;
};

const HEIGHT = 6;

/** The brand-gradient progress bar on a sand track. */
export function ProgressBar({ value, style }: ProgressBarProps) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100);

  return (
    <View
      style={[styles.track, style]}
      accessible
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: percent }}
    >
      <View style={[styles.fill, gradients.brand, { width: `${percent}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: HEIGHT,
    borderRadius: radius.full,
    backgroundColor: colors.background.chip,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: radius.full,
  },
});
