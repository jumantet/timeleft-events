import { StyleSheet, View } from "react-native";

import { gradients, spacing } from "@/theme";

/**
 * Laid over the top of a scrolling list: what scrolls under the content above fades out
 * instead of being cut. Lets touches through.
 */
export function ScrollEdge() {
  return (
    <View
      testID="scroll-edge"
      pointerEvents="none"
      style={[styles.edge, gradients.scrollEdge]}
    />
  );
}

const styles = StyleSheet.create({
  edge: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: spacing.xxl,
  },
});
