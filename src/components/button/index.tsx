import * as Haptics from "expo-haptics";
import { Platform, Pressable, StyleSheet } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { Text } from "@/components/text";
import { colors, radius, sizes, spacing } from "@/theme";

export type ButtonProps = {
  label: string;
  onPress: () => void;
};

/** Strong ease-out: the press answers at once and settles. */
const PRESS = { duration: 120, easing: Easing.bezier(0.23, 1, 0.32, 1) };

/**
 * The primary action: an ink pill with white text. It answers the finger as it lands, not when
 * it lifts: it shrinks to 97 % in 120 ms with a light haptic tap, and grows back on release.
 * With Reduce Motion it dims instead of shrinking. Runs on the UI thread.
 */
export function Button({ label, onPress }: ButtonProps) {
  const reduceMotion = useReducedMotion();
  const pressed = useSharedValue(0);

  const style = useAnimatedStyle(() => {
    const value = pressed.get();
    return reduceMotion
      ? { opacity: 1 - value * 0.2 }
      : { transform: [{ scale: 1 - value * 0.03 }] };
  });

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      onPressIn={() => {
        pressed.set(withTiming(1, PRESS));
        pressHaptic();
      }}
      onPressOut={() => pressed.set(withTiming(0, PRESS))}
      // A finger that drifts a little while pressing still presses.
      pressRetentionOffset={RETENTION}
    >
      <Animated.View style={[styles.button, style]}>
        <Text variant="bodyStrong" color={colors.text.inverse}>
          {label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

function pressHaptic() {
  // Browsers have nothing to play it on.
  if (Platform.OS === "web") return;
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

const RETENTION = { top: 20, bottom: 20, left: 20, right: 20 };

const styles = StyleSheet.create({
  button: {
    height: sizes.button,
    paddingHorizontal: spacing["3xl"],
    borderRadius: radius.full,
    backgroundColor: colors.action.primary,
    alignItems: "center",
    justifyContent: "center",
  },
});
