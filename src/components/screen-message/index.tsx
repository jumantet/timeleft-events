import { StyleSheet, View } from "react-native";

import { Button } from "@/components/button";
import { Text } from "@/components/text";
import { layout, spacing } from "@/theme";

export type ScreenMessageProps = {
  message: string;
  /** The way out: retry, clear the filters, go back. */
  action?: { label: string; onPress: () => void };
};

/**
 * A message in the middle of the space it fills, with what to do about it: a failed load, an
 * event that's gone, a filter with no match.
 */
export function ScreenMessage({ message, action }: ScreenMessageProps) {
  return (
    <View style={styles.centered}>
      <Text style={styles.message}>{message}</Text>
      {action ? <Button label={action.label} onPress={action.onPress} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.lg,
    padding: layout.screenPadding,
  },
  message: {
    textAlign: "center",
  },
});
