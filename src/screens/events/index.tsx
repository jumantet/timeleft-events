import { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";

import { EventList } from "@/components/event-list";
import { EventListSkeleton } from "@/components/event-list-skeleton";
import { ScreenMessage } from "@/components/screen-message";
import { ScrollEdge } from "@/components/scroll-edge";
import { useDateFormat } from "@/hooks/use-date-format";
import { typeNamesInEveryLanguage } from "@/hooks/use-event-type-name";
import { useEventsFeed } from "@/hooks/use-events-feed";
import { usePagination } from "@/hooks/use-pagination";
import { useTranslate } from "@/lib/i18n";
import { colors, layout, spacing, type EventCategory } from "@/theme";
import type { TimeleftEvent } from "@/types/event";
import {
  filterByCategory,
  filterByPeriod,
  getCategoryOptions,
  type DatePeriod,
} from "@/utils/events/filter-events";
import { orderByDate } from "@/utils/events/group-by-week";
import { buildSearchIndex, searchEvents } from "@/utils/events/search-events";
import { openEvent } from "@/utils/navigation";

import { EventFilters } from "./components/filters";
import { EventsHeader } from "./components/header";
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

  const events = data?.events ?? NO_EVENTS;
  const options = useMemo(() => getCategoryOptions(events), [events]);
  // Normalized once per feed, not on every key typed.
  const searchIndex = useMemo(
    () => buildSearchIndex(events, typeNamesInEveryLanguage),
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
      <ScreenMessage
        message={t("loadError")}
        action={{ label: t("retry"), onPress: () => refetch() }}
      />
    );
  } else if (data === undefined) {
    content = <EventListSkeleton />;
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
          <ScreenMessage
            message={search.trim() === "" ? t("noMatch") : t("noSearchMatch")}
            action={{ label: t("clearFilters"), onPress: clearFilters }}
          />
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
              onPressEvent={openEventScreen}
              over={period === "past"}
            />
            {/* Cards fade out as they scroll under the chips. */}
            <ScrollEdge />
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

function openEventScreen(event: TimeleftEvent) {
  openEvent(event.id);
}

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
});
