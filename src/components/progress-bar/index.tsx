import { useEffect } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

import { colors, gradients, radius } from "@/theme";

export type ProgressBarProps = {
  /** Between 0 and 1; values outside are clamped. */
  value: number;
  /**
   * Fills up from empty once shown, after `delay` ms: for a screen about one event, not for
   * rows of a list. Without it, the bar is drawn full at once.
   */
  animateIn?: boolean;
  delay?: number;
  style?: StyleProp<ViewStyle>;
};

const HEIGHT = 6;
/** Strong ease-out: the bar shoots ahead, then eases into its value. */
const FILL = { duration: 800, easing: Easing.bezier(0.23, 1, 0.32, 1) };

/**
 * The brand-gradient progress bar on a sand track. The fill is out of the layout and has no
 * children, so animating its width moves nothing else. With Reduce Motion it is drawn full.
 */
export function ProgressBar({
  value,
  animateIn = false,
  delay = 0,
  style,
}: ProgressBarProps) {
  const ratio = Math.min(1, Math.max(0, value));
  const percent = Math.round(ratio * 100);
  const reduceMotion = useReducedMotion();
  const animate = animateIn && !reduceMotion;
  const fill = useSharedValue(animate ? 0 : ratio);

  useEffect(() => {
    fill.set(animate ? withDelay(delay, withTiming(ratio, FILL)) : ratio);
  }, [animate, delay, ratio, fill]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${fill.get() * 100}%`,
  }));

  return (
    <View
      style={[styles.track, style]}
      accessible
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: percent }}
    >
      <Animated.View style={[styles.fill, gradients.brand, fillStyle]} />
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
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    borderRadius: radius.full,
  },
});
