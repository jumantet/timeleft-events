import type { LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet } from "react-native";

import { colors, iconSize, iconStrokeWidth, sizes, spacing } from "@/theme";

export type IconButtonProps = {
  icon: LucideIcon;
  /** What the button does, read by screen readers: the icon alone says nothing. */
  label: string;
  onPress: () => void;
};

/** A bare icon the size of a round button, dimmed while pressed: back, share, close. */
export function IconButton({ icon: Icon, label, onPress }: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={spacing.sm}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Icon
        color={colors.icon.primary}
        size={iconSize.lg}
        strokeWidth={iconStrokeWidth}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: sizes.roundButton,
    height: sizes.roundButton,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.5,
  },
});
