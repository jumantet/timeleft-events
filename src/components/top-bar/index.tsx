import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { layout, spacing } from "@/theme";

export type TopBarProps = {
  /** Usually a back button. */
  left?: ReactNode;
  /** Usually actions on what the screen shows, like sharing it. */
  right?: ReactNode;
};

/** A screen's own top bar, under the status bar, for screens without a native header. */
export function TopBar({ left, right }: TopBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: insets.top + spacing.sm }]}>
      <View>{left}</View>
      <View>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: layout.screenPadding,
  },
});
