import {
  FlashList,
  type FlashListRef,
  type ListRenderItem,
} from "@shopify/flash-list";
import * as Haptics from "expo-haptics";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type ReactElement,
  type ReactNode,
} from "react";
import {
  ActivityIndicator,
  Platform,
  RefreshControl,
  StyleSheet,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";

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
  /** Already in date order (`orderByDate`), as a page of it may be. */
  events: readonly TimeleftEvent[];
  /**
   * Changes when the user asks for other events (another search or filter): the list goes
   * back to its top and the rows fade in again. Neither the next page nor a refresh replays
   * it. By default, `events`.
   */
  contentKey?: unknown;
  /** The user's date settings, from `useDateFormat`: dates, and the first day of the week. */
  dateFormat?: DateFormat;
  refreshing?: boolean;
  onRefresh?: () => void;
  /** More events follow `events`: a spinner ends the list, and nearing it calls `onEndReached`. */
  hasMore?: boolean;
  onEndReached?: () => void;
  onPressEvent?: (event: TimeleftEvent) => void;
  /** Every event is over (the Past list): the cards say so, even where the feed doesn't. */
  over?: boolean;
  /** Shown instead of the default "No events for now" when `events` is empty. */
  empty?: ReactElement;
};

/** Strong ease-out: entering content starts fast and settles. */
const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
const REVEAL_DURATION = 280;
/** How far rows rise as they fade in. */
const REVEAL_OFFSET = 12;

/**
 * Events grouped by week under a title row. Virtualized with FlashList: a feed can have over a
 * thousand events, and only the visible cards are rendered.
 *
 * Motion: when the content changes, the rows on screen fade in and rise together, driven by one
 * shared value on the UI thread. Rows don't get their own `entering` animation, which recycling
 * would replay while scrolling; a row scrolled into view later is simply there. Reduce Motion
 * keeps the fade and drops the rise.
 */
export function EventList({
  events,
  contentKey = events,
  dateFormat,
  refreshing = false,
  onRefresh,
  hasMore = false,
  onEndReached,
  onPressEvent,
  over = false,
  empty,
}: EventListProps) {
  const t = useTranslate(eventListTranslations);
  const reduceMotion = useReducedMotion();
  const firstWeekday = dateFormat?.firstWeekday;
  const items = useMemo(
    () => groupEventsByWeek(events, { firstWeekday }),
    [events, firstWeekday],
  );

  const list = useRef<FlashListRef<EventListItem>>(null);
  const reveal = useSharedValue(0);
  useEffect(() => {
    // Other events start from the top, where the first of them is.
    list.current?.scrollToOffset({ offset: 0, animated: false });
    reveal.set(
      withSequence(
        withTiming(0, { duration: 0 }),
        withTiming(1, { duration: REVEAL_DURATION, easing: EASE_OUT }),
      ),
    );
  }, [contentKey, reveal]);

  const refresh = useCallback(() => {
    // One light tap as the pull commits, with the spinner: the moment the refresh starts.
    if (Platform.OS !== "web") {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onRefresh?.();
  }, [onRefresh]);

  const renderItem: ListRenderItem<EventListItem> = useCallback(
    ({ item }) => (
      <Reveal progress={reveal} reduceMotion={reduceMotion}>
        {item.kind === "week" ? (
          <WeekHeader title={formatWeekTitle(t, item, dateFormat)} />
        ) : (
          <View style={styles.row}>
            <EventCard
              event={item.event}
              dateFormat={dateFormat}
              isOver={over}
              onPress={onPressEvent}
            />
          </View>
        )}
      </Reveal>
    ),
    [reveal, reduceMotion, t, dateFormat, over, onPressEvent],
  );

  return (
    <FlashList
      ref={list}
      testID="event-list"
      showsVerticalScrollIndicator={false}
      data={items}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      getItemType={getItemType}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={colors.icon.secondary}
            colors={[colors.action.primary]}
          />
        ) : undefined
      }
      onEndReached={hasMore ? onEndReached : undefined}
      onEndReachedThreshold={0.5}
      contentContainerStyle={styles.content}
      // Kept off: when the events change, the list starts at the top rather than scrolling to
      // keep the previous first card in view.
      maintainVisibleContentPosition={NO_ANCHOR}
      ListFooterComponent={
        hasMore ? (
          <ActivityIndicator
            accessibilityLabel={t("loadingMore")}
            color={colors.icon.secondary}
            style={styles.footer}
          />
        ) : null
      }
      ListEmptyComponent={
        empty ?? (
          <Text color={colors.text.secondary} style={styles.empty}>
            {t("empty")}
          </Text>
        )
      }
    />
  );
}

/** A row that follows the list's reveal: transparent and lower at 0, in place at 1. */
function Reveal({
  progress,
  reduceMotion,
  children,
}: {
  progress: SharedValue<number>;
  reduceMotion: boolean;
  children: ReactNode;
}) {
  const style = useAnimatedStyle(() => {
    const value = progress.get();
    return {
      opacity: value,
      transform: [
        { translateY: reduceMotion ? 0 : (1 - value) * REVEAL_OFFSET },
      ],
    };
  });
  return <Animated.View style={style}>{children}</Animated.View>;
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
    <Text
      variant="body"
      color={colors.text.secondary}
      accessibilityRole="header"
      style={styles.header}
    >
      {title}
    </Text>
  );
}

const NO_ANCHOR = { disabled: true };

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
  footer: {
    paddingVertical: spacing.xl,
  },
  empty: {
    paddingTop: spacing["3xl"],
    textAlign: "center",
  },
});
