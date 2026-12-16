import { FlashList, type ListRenderItem } from "@shopify/flash-list";
import { useCallback, useMemo } from "react";
import { StyleSheet, View } from "react-native";

import { EventCard } from "@/components/event-card";
import { Text } from "@/components/text";
import { useTranslate, type Translate } from "@/lib/i18n";
import { colors, layout, spacing } from "@/theme";
import type { TimeleftEvent } from "@/types/event";
import { formatShortDate, type DateFormat } from "@/utils/events/format-event";
import {
  groupEventsByWeek,
  type EventListItem,
  type WeekSection,
} from "@/utils/events/group-by-week";

import { eventListTranslations } from "./i18n";

export type EventListProps = {
  events: readonly TimeleftEvent[];
  /** The user's date settings, from `useDateFormat`: dates, and the first day of the week. */
  dateFormat?: DateFormat;
  refreshing?: boolean;
  onRefresh?: () => void;
  onPressEvent?: (event: TimeleftEvent) => void;
};

/**
 * Events from the closest to the farthest, grouped by week under a title row: upcoming weeks
 * first, then past ones. Virtualized with FlashList: a feed can have over a thousand events,
 * and only the visible cards are rendered.
 */
export function EventList({
  events,
  dateFormat,
  refreshing = false,
  onRefresh,
  onPressEvent,
}: EventListProps) {
  const t = useTranslate(eventListTranslations);
  const firstWeekday = dateFormat?.firstWeekday;
  const items = useMemo(
    () => groupEventsByWeek(events, { firstWeekday }),
    [events, firstWeekday],
  );

  const renderItem: ListRenderItem<EventListItem> = useCallback(
    ({ item }) =>
      item.kind === "week" ? (
        <WeekHeader title={formatWeekTitle(t, item, dateFormat)} />
      ) : (
        <View style={styles.row}>
          <EventCard
            event={item.event}
            dateFormat={dateFormat}
            onPress={onPressEvent}
          />
        </View>
      ),
    [t, dateFormat, onPressEvent],
  );

  return (
    <FlashList
      data={items}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      getItemType={getItemType}
      refreshing={refreshing}
      onRefresh={onRefresh}
      contentContainerStyle={styles.content}
      ListEmptyComponent={
        <Text color={colors.text.secondary} style={styles.empty}>
          {t("empty")}
        </Text>
      }
    />
  );
}

type Messages = (typeof eventListTranslations)["en"];

/** "This week", "Earlier this week", "Next week", "Last week", then "Week of December 21". */
function formatWeekTitle(
  t: Translate<Messages>,
  week: WeekSection,
  dateFormat: DateFormat | undefined,
) {
  if (week.offset === 0)
    return week.isPast ? t("earlierThisWeek") : t("thisWeek");
  if (week.offset === 1) return t("nextWeek");
  if (week.offset === -1) return t("lastWeek");
  return t("weekOf", { date: formatShortDate(week.start, dateFormat) });
}

function WeekHeader({ title }: { title: string }) {
  return (
    <Text variant="titleS" accessibilityRole="header" style={styles.header}>
      {title}
    </Text>
  );
}

const keyExtractor = (item: EventListItem) => item.key;
const getItemType = (item: EventListItem) => item.kind;

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: spacing["3xl"],
  },
  header: {
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
  },
  row: {
    paddingBottom: layout.cardGap,
  },
  empty: {
    paddingTop: spacing["3xl"],
    textAlign: "center",
  },
});
