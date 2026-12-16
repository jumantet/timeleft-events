import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

import { Button } from "@/components/button";
import { EventCardSkeleton } from "@/components/event-card-skeleton";
import { EventFilters } from "@/components/event-filters";
import { EventList } from "@/components/event-list";
import { Text } from "@/components/text";
import { useDateFormat } from "@/hooks/use-date-format";
import { useEventsFeed } from "@/hooks/use-events-feed";
import { usePagination } from "@/hooks/use-pagination";
import { useTranslate } from "@/lib/i18n";
import { colors, layout, spacing, type EventCategory } from "@/theme";
import type { TimeleftEvent } from "@/types/event";
import {
  filterByCategory,
  filterNotStarted,
  filterByPeriod,
  getCategoryOptions,
  type DatePeriod,
} from "@/utils/events/filter-events";
import { orderByDate } from "@/utils/events/group-by-week";

import { eventsScreenTranslations } from "./i18n";

const NO_EVENTS: readonly TimeleftEvent[] = [];

/** Events rendered at first, and added each time the list nears its end. */
const PAGE_SIZE = 50;

/**
 * Browse upcoming events by week, closest first, narrowed by a date chip (today, this week,
 * this month) and the category chips the user picks,
 * 50 at a time: 50 more render as the list nears its end, and a new filter starts over at 50.
 * The visible list is derived from the feed, the chips and the page count: nothing else is
 * stored. While
 * the first load runs, ten card skeletons stand in for the list; a failed first load offers to
 * retry; a refresh keeps the list and the chips.
 */
export default function EventsScreen() {
  const t = useTranslate(eventsScreenTranslations);
  const { data, error, refetch, isRefetching } = useEventsFeed();
  const dateFormat = useDateFormat();
  const [period, setPeriod] = useState<DatePeriod | null>(null);
  const [categories, setCategories] = useState<EventCategory[]>([]);

  // Events whose time has passed are left out: checked again whenever the feed loads.
  const events = useMemo(
    () => (data ? filterNotStarted(data.events) : NO_EVENTS),
    [data],
  );
  const options = useMemo(() => getCategoryOptions(events), [events]);
  // Filtered, then in date order, then a page at a time: the page is the closest events.
  const firstWeekday = dateFormat.firstWeekday;
  const orderedEvents = useMemo(
    () =>
      orderByDate(
        filterByCategory(
          filterByPeriod(events, period, { firstWeekday }),
          categories,
        ),
      ),
    [events, period, firstWeekday, categories],
  );
  const page = usePagination(orderedEvents, PAGE_SIZE);

  const clearFilters = () => {
    setPeriod(null);
    setCategories([]);
  };

  if (data === undefined && error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.message}>{t("loadError")}</Text>
        <Button label={t("retry")} onPress={() => refetch()} />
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
      {/* Outside the list, so the chips stay under the header while the events scroll. */}
      <View style={styles.filters}>
        <EventFilters
          period={period}
          onPeriodChange={setPeriod}
          categories={options}
          selected={categories}
          onChange={setCategories}
        />
      </View>
      {events.length > 0 && orderedEvents.length === 0 ? (
        // In the middle of the space under the chips, in place of the list.
        <View style={styles.centered}>
          <Text style={styles.message}>{t("noMatch")}</Text>
          <Button label={t("clearFilters")} onPress={clearFilters} />
        </View>
      ) : (
        <EventList
          events={page.visible}
          contentKey={orderedEvents}
          hasMore={page.hasMore}
          onEndReached={page.loadMore}
          dateFormat={dateFormat}
          refreshing={isRefetching}
          onRefresh={refetch}
        />
      )}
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
  filters: {
    paddingHorizontal: layout.screenPadding,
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
});
