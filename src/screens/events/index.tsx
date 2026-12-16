import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import { EventCardSkeleton } from "@/components/event-card-skeleton";
import { EventList } from "@/components/event-list";
import { Text } from "@/components/text";
import { useDateFormat } from "@/hooks/use-date-format";
import { useEventsFeed } from "@/hooks/use-events-feed";
import { useTranslate } from "@/lib/i18n";
import { colors, layout, radius, sizes, spacing } from "@/theme";

import { eventsScreenTranslations } from "./i18n";

/**
 * Browse events, the closest first, by week. While the first load runs, ten card skeletons stand
 * in for the list; a failed first load offers to retry; a refresh keeps the list.
 */
export default function EventsScreen() {
  const t = useTranslate(eventsScreenTranslations);
  const { data, error, refetch, isRefetching } = useEventsFeed();
  const dateFormat = useDateFormat();

  if (data === undefined && error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.message}>{t("loadError")}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => refetch()}
          style={styles.retry}
        >
          <Text variant="bodyStrong" color={colors.text.inverse}>
            {t("retry")}
          </Text>
        </Pressable>
      </View>
    );
  }

  if (data === undefined) {
    return (
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.skeletons}
        scrollEnabled={false}
        accessible
        accessibilityLabel={t("loading")}
        accessibilityState={{ busy: true }}
      >
        {SKELETON_KEYS.map((key) => (
          <EventCardSkeleton key={key} />
        ))}
      </ScrollView>
    );
  }

  // In production, once the user shares their location (`useCurrentCity`), this list would
  // only keep the events near them: the events of their city (`event.zone.city`), since the
  // feed has city names but no coordinates; every event when the city is unknown or declined.
  // Not done for this test on purpose: a tester outside the feed's cities would get an empty
  // list and could not browse anything.
  return (
    <View style={styles.screen}>
      <EventList
        events={data.events}
        dateFormat={dateFormat}
        refreshing={isRefetching}
        onRefresh={refetch}
      />
    </View>
  );
}

const SKELETON_KEYS = Array.from(
  { length: 10 },
  (_, index) => `skeleton-${index}`,
);

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background.app,
  },
  skeletons: {
    gap: layout.cardGap,
    padding: layout.screenPadding,
    paddingTop: spacing.xl,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.lg,
    padding: layout.screenPadding,
    backgroundColor: colors.background.app,
  },
  message: {
    textAlign: "center",
  },
  retry: {
    height: sizes.button,
    paddingHorizontal: spacing["3xl"],
    borderRadius: radius.full,
    backgroundColor: colors.action.primary,
    justifyContent: "center",
  },
});
