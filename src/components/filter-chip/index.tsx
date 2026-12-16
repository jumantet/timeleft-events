import type { LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet } from "react-native";

import { Text } from "@/components/text";
import { colors, radius, sizes, spacing } from "@/theme";

export type FilterChipProps = {
  label: string;
  selected: boolean;
  /** `radio` when only one chip of its row can be on (a date range); `checkbox` by default. */
  role?: "checkbox" | "radio";
  onPress: () => void;
  /** Before the label, in the label's color: the category's icon. */
  icon?: LucideIcon;
};

/**
 * A chip that is on or off: sand when off, ink with white text when on. Reads as a checkbox,
 * so screen readers say whether it is picked.
 */
export function FilterChip({
  label,
  selected,
  role = "checkbox",
  onPress,
  icon: Icon,
}: FilterChipProps) {
  const color = selected ? colors.text.inverse : colors.text.primary;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={role}
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
      // The chip is 28 pt tall; the touch area reaches the 44 pt minimum.
      hitSlop={{ top: 8, bottom: 8 }}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.selected,
        pressed && styles.pressed,
      ]}
    >
      {Icon ? <Icon color={color} size={14} strokeWidth={2.25} /> : null}
      <Text variant="label" color={color}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    minHeight: sizes.chip,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    backgroundColor: colors.background.chip,
  },
  selected: {
    backgroundColor: colors.background.inverse,
  },
  pressed: {
    opacity: 0.7,
  },
});
