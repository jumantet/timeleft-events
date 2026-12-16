import { Link } from "expo-router";
import { StyleSheet, View } from "react-native";

import { Text } from "@/components/Text";
import { colors, layout, spacing } from "@/theme";

/** Placeholder until the Home screen is built. */
export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text variant="displayM">Timeleft Events</Text>
      <Link href="/design-system">
        <Text variant="bodyStrong" color={colors.text.link}>
          See the design tokens
        </Text>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    gap: spacing.lg,
    padding: layout.screenPadding,
    backgroundColor: colors.background.app,
  },
});
