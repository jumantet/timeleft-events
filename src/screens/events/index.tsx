import { router } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

import { Button } from "@/components/button";
import { EventCardSkeleton } from "@/components/event-card-skeleton";
import { EventFilters } from "@/components/event-filters";
import { eventFiltersTranslations } from "@/components/event-filters/i18n";
import { EventsHeader } from "@/components/events-header";
import { EventList } from "@/components/event-list";
import { Text } from "@/components/text";
import { useDateFormat } from "@/hooks/use-date-format";
import { useEventsFeed } from "@/hooks/use-events-feed";
import { usePagination } from "@/hooks/use-pagination";
import { LANGUAGES, useTranslate } from "@/lib/i18n";
import {
  colors,
  gradients,
  layout,
  spacing,
  type EventCategory,
} from "@/theme";
import type { TimeleftEvent } from "@/types/event";
import {
  filterByCategory,
  filterNotStarted,
  filterByPeriod,
  getCategoryOptions,
  type DatePeriod,
} from "@/utils/events/filter-events";
import { getEventCategory } from "@/utils/events/format-event";
import { orderByDate } from "@/utils/events/group-by-week";
import { buildSearchIndex, searchEvents } from "@/utils/events/search-events";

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
  const { data, error, refetch } = useEventsFeed();
  // The spinner is for the user's pull only: a refetch in the background (stale data, the app
  // back in front) updates the list without one.
  const [pulling, setPulling] = useState(false);
  const refresh = async () => {
    setPulling(true);
    try {
      await refetch();
    } finally {
      setPulling(false);
    }
  };
  const dateFormat = useDateFormat();
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState<DatePeriod | null>(null);
  const [categories, setCategories] = useState<EventCategory[]>([]);

  // Events whose time has passed are left out: checked again whenever the feed loads.
  const events = useMemo(
    () => (data ? filterNotStarted(data.events) : NO_EVENTS),
    [data],
  );
  const options = useMemo(() => getCategoryOptions(events), [events]);
  // Normalized once per feed, not on every key typed.
  const searchIndex = useMemo(
    () => buildSearchIndex(events, typeNames),
    [events],
  );
  // Searched, filtered, then in date order, then a page at a time: the page is the closest.
  const firstWeekday = dateFormat.firstWeekday;
  const orderedEvents = useMemo(
    () =>
      orderByDate(
        filterByCategory(
          filterByPeriod(searchEvents(events, search, searchIndex), period, {
            firstWeekday,
          }),
          categories,
        ),
      ),
    [events, search, searchIndex, period, firstWeekday, categories],
  );
  // What the user asked for. The list starts over (top, first page, fade in) when it changes,
  // not when a refresh only updates the events: their place in the list is kept.
  const filterKey = [search.trim(), period, ...categories].join("|");
  const page = usePagination(orderedEvents, PAGE_SIZE, filterKey);

  const clearFilters = () => {
    setSearch("");
    setPeriod(null);
    setCategories([]);
  };

  // In production, once the user shares their location (`useCurrentCity`), this list would
  // only keep the events near them: the events of their city (`event.zone.city`), since the
  // feed has city names but no coordinates; every event when the city is unknown or declined.
  // Not done for this test on purpose: a tester outside the feed's cities would get an empty
  // list and could not browse anything.
  let content;
  if (data === undefined && error) {
    content = (
      <View style={styles.centered}>
        <Text style={styles.message}>{t("loadError")}</Text>
        <Button label={t("retry")} onPress={() => refetch()} />
      </View>
    );
  } else if (data === undefined) {
    content = (
      <ScrollView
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
  } else {
    content = (
      <>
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
            <Text style={styles.message}>
              {search.trim() === "" ? t("noMatch") : t("noSearchMatch")}
            </Text>
            <Button label={t("clearFilters")} onPress={clearFilters} />
          </View>
        ) : (
          <View style={styles.list}>
            <EventList
              events={page.visible}
              contentKey={filterKey}
              hasMore={page.hasMore}
              onEndReached={page.loadMore}
              dateFormat={dateFormat}
              refreshing={pulling}
              onRefresh={refresh}
              onPressEvent={openEvent}
            />
            {/* Over the list's top edge: cards fade out as they scroll under the chips. */}
            <View
              pointerEvents="none"
              style={[styles.scrollEdge, gradients.scrollEdge]}
            />
          </View>
        )}
      </>
    );
  }

  return (
    <View style={styles.screen}>
      <EventsHeader search={search} onSearchChange={setSearch} />
      {content}
    </View>
  );
}

/** A type's names in every language the app speaks, so "diner" finds dinners. */
function typeNames(type: string): string[] {
  const category = getEventCategory(type);
  return category
    ? LANGUAGES.map((language) => eventFiltersTranslations[language][category])
    : [];
}

/** The event's own screen, to learn more before booking. */
function openEvent(event: TimeleftEvent) {
  router.push({ pathname: "/event/[id]", params: { id: event.id } });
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
    paddingBottom: spacing.md,
  },
  list: {
    flex: 1,
  },
  scrollEdge: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: spacing.xxl,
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
