import { ArrowRight } from "lucide-react-native";
import { memo } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { CategoryTile } from "@/components/category-tile";
import { ProgressBar } from "@/components/progress-bar";
import { Text } from "@/components/text";
import { useEventTypeName } from "@/hooks/use-event-type-name";
import { useTranslate, type Translate } from "@/lib/i18n";
import {
  colors,
  iconSize,
  layout,
  radius,
  shadows,
  sizes,
  spacing,
} from "@/theme";
import type { EventStatus, TimeleftEvent } from "@/types/event";
import { getAvailability } from "@/utils/events/availability";
import {
  type DateFormat,
  formatEventDate,
  formatEventLocation,
  formatEventTime,
  getEventCategory,
} from "@/utils/events/format-event";

import { eventCardTranslations } from "./i18n";

type Messages = (typeof eventCardTranslations)["en"];

const STATUS_KEYS = {
  upcoming: "statusUpcoming",
  past: "statusPast",
  cancelled: "statusCancelled",
  unknown: "statusUnknown",
} as const satisfies Record<EventStatus, keyof Messages>;

export type EventCardProps = {
  event: TimeleftEvent;
  /** The user's date settings, from `useDateFormat`. */
  dateFormat?: DateFormat;
  /** Over by the clock even if the feed still calls it upcoming: the Past list. */
  isOver?: boolean;
  /** Receives the event, so a list can pass one stable callback to every card. */
  onPress?: (event: TimeleftEvent) => void;
};

/**
 * An event in a list: what, when and where, then how full it is. Upcoming is the default and
 * gets no badge; any other status is written next to the seats. Seats left only matter while
 * an event can be booked: a past or cancelled one shows how many were booked.
 */
export const EventCard = memo(function EventCard({
  event,
  dateFormat,
  isOver: overByClock = false,
  onPress,
}: EventCardProps) {
  const t = useTranslate(eventCardTranslations);
  const typeName = useEventTypeName();
  const category = getEventCategory(event.type);
  const type = typeName(event.type);
  const date = formatEventDate(event.timestamp, dateFormat);
  const time = formatEventTime(event.timestamp, dateFormat);
  const location = formatEventLocation(event.zone);
  const isOver = overByClock || event.status === "past";
  const shownStatus = isOver ? "past" : event.status;
  const status = t(STATUS_KEYS[shownStatus]);
  const availability = getAvailability(event);
  const booked = t("booked", {
    booked: event.booked,
    capacity: event.capacity,
  });
  const isClosed = isOver || event.status === "cancelled";
  const seats = isClosed ? booked : formatSpotsLeft(t, availability);
  const seatsColor =
    !isClosed && (availability.isFull || availability.isAlmostFull)
      ? colors.text.accent
      : colors.text.secondary;

  return (
    <Pressable
      onPress={onPress ? () => onPress(event) : undefined}
      accessibilityRole="button"
      accessibilityLabel={[
        `${type}, ${t("dateAtTime", { date, time })}`,
        location,
        isClosed ? seats : `${seats}, ${booked}`,
        status,
      ].join(". ")}
      accessibilityHint={t("openHint")}
      style={({ pressed }) => [
        styles.card,
        shadows.card,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.header}>
        <CategoryTile category={category} />
        <View style={styles.details}>
          <Text variant="titleS">{date}</Text>
          <Text variant="callout">
            {type} · {time}
          </Text>
          <Text
            variant="caption"
            color={colors.text.secondary}
            numberOfLines={1}
          >
            {location}
          </Text>
        </View>
        <View style={styles.arrow}>
          <ArrowRight
            color={colors.icon.inverse}
            size={iconSize.sm}
            strokeWidth={2.25}
          />
        </View>
      </View>

      <View style={styles.footer}>
        {shownStatus === "upcoming" ? null : (
          <StatusChip
            label={status}
            isCancelled={shownStatus === "cancelled"}
          />
        )}
        <ProgressBar value={availability.fillRatio} style={styles.bar} />
        <Text variant="label" color={seatsColor}>
          {seats}
        </Text>
      </View>
    </Pressable>
  );
});

/** "Full", "1 spot left", "12 spots left". */
function formatSpotsLeft(
  t: Translate<Messages>,
  { spotsLeft, isFull }: ReturnType<typeof getAvailability>,
) {
  return isFull ? t("full") : t("spotsLeft", { count: spotsLeft });
}

function StatusChip({
  label,
  isCancelled,
}: {
  label: string;
  isCancelled: boolean;
}) {
  return (
    <View style={styles.chip}>
      <Text
        variant="label"
        color={isCancelled ? colors.text.destructive : colors.text.secondary}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    padding: layout.cardPadding,
    borderRadius: radius.lg,
    backgroundColor: colors.background.card,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  details: {
    flex: 1,
    gap: spacing.xxs,
  },
  arrow: {
    width: sizes.roundButtonSmall,
    height: sizes.roundButtonSmall,
    borderRadius: radius.full,
    backgroundColor: colors.action.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  footer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.sm,
  },
  bar: {
    flex: 1,
    minWidth: 96,
  },
  chip: {
    height: sizes.chip,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    backgroundColor: colors.background.chip,
    justifyContent: "center",
  },
});
