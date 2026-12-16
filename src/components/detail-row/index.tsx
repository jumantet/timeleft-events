import type { LucideIcon } from "lucide-react-native";
import { StyleSheet, View } from "react-native";

import { Text } from "@/components/text";
import {
  colors,
  iconSize,
  iconStrokeWidth,
  radius,
  sizes,
  spacing,
} from "@/theme";

export type DetailRowProps = {
  icon: LucideIcon;
  label: string;
  value: string;
};

/** A fact with its icon and a small label above it: "When · Monday 30 August at 20:00". */
export function DetailRow({ icon: Icon, label, value }: DetailRowProps) {
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`${label}: ${value}`}
    >
      <View style={styles.icon}>
        <Icon
          color={colors.icon.primary}
          size={iconSize.md}
          strokeWidth={iconStrokeWidth}
        />
      </View>
      <View style={styles.text}>
        <Text variant="caption" color={colors.text.secondary}>
          {label}
        </Text>
        <Text variant="callout">{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  icon: {
    width: sizes.roundButton,
    height: sizes.roundButton,
    borderRadius: radius.md,
    backgroundColor: colors.background.callout,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    flex: 1,
    gap: spacing.xxs,
  },
});
