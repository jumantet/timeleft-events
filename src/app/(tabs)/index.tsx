import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";

import { Text } from "@/components/Text";
import { useEventsFeed } from "@/features/events/useEventsFeed";
import { colors, layout, spacing } from "@/theme";

/** Placeholder until the Home screen is built: shows that the feed loads. */
export default function HomeScreen() {
  const { data, error, isFetching, refetch } = useEventsFeed();

  return (
    <View style={styles.container}>
      <Text variant="displayM">Timeleft Events</Text>
      {data !== undefined ? (
        <Text variant="bodyStrong">
          {data.events.length} events, {data.issues.length} left out
        </Text>
      ) : error ? (
        <Pressable accessibilityRole="button" onPress={() => refetch()}>
          <Text color={colors.text.link}>
            Couldn&apos;t load the events: {error.message}. Tap to retry.
          </Text>
        </Pressable>
      ) : (
        <ActivityIndicator accessibilityLabel="Loading events" />
      )}
      {isFetching && data !== undefined ? <Text>Refreshing…</Text> : null}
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
