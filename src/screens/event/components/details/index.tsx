import { CalendarDays, MapPin, Users } from "lucide-react-native";
import { ScrollView, StyleSheet, View } from "react-native";
import Animated, { FadeInDown, ReduceMotion } from "react-native-reanimated";

import { CategoryTile } from "@/components/category-tile";
import { DetailRow } from "@/components/detail-row";
import { ProgressBar } from "@/components/progress-bar";
import { Text } from "@/components/text";
import { useDateFormat } from "@/hooks/use-date-format";
import { useEventTypeName } from "@/hooks/use-event-type-name";
import { useTranslate } from "@/lib/i18n";
import { colors, layout, radius, shadows, spacing } from "@/theme";
import type { TimeleftEvent } from "@/types/event";
import { getAvailability } from "@/utils/events/availability";
import {
  formatEventDate,
  formatEventLocation,
  formatEventTime,
  getEventCategory,
} from "@/utils/events/format-event";

import { eventDetailsTranslations } from "./i18n";

/**
 * The content rises into place on a spring as the screen fades in: a soft settle, no overshoot.
 * Each block follows the one above by 50 ms. With Reduce Motion it only fades.
 */
function rise(order: number) {
  return FadeInDown.springify()
    .duration(450)
    .dampingRatio(1)
    .delay(order * 50)
    .reduceMotion(ReduceMotion.System);
}
const RISE = [rise(0), rise(1), rise(2)] as const;

export type EventDetailsProps = {
  event: TimeleftEvent;
  /** Over by the clock even when the feed still calls it upcoming. */
  isOver: boolean;
};

/** What and when, how full it is, where and how many people: the event's screen, scrolling. */
export function EventDetails({ event, isOver }: EventDetailsProps) {
  const t = useTranslate(eventDetailsTranslations);
  const typeName = useEventTypeName();
  const dateFormat = useDateFormat();
  const date = formatEventDate(event.timestamp, dateFormat);
  const time = formatEventTime(event.timestamp, dateFormat);
  const availability = getAvailability(event);
  const scarce = !isOver && (availability.isFull || availability.isAlmostFull);

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Animated.View entering={RISE[0]} style={styles.hero}>
        <CategoryTile category={getEventCategory(event.type)} size="large" />
        <Text variant="displayL" accessibilityRole="header">
          {typeName(event.type)}
        </Text>
        <Text variant="titleS" style={styles.centeredText}>
          {date} · {time}
        </Text>
        <Text
          variant="callout"
          color={colors.text.secondary}
          style={styles.centeredText}
        >
          {formatEventLocation(event.zone)}
        </Text>
      </Animated.View>

      <Animated.View entering={RISE[1]} style={[styles.card, shadows.card]}>
        <Text variant="titleS">{t("spots")}</Text>
        <ProgressBar
          value={availability.fillRatio}
          // Fills once its card has risen into place.
          animateIn
          delay={350}
        />
        <View style={styles.spots}>
          <Text
            variant="callout"
            color={scarce ? colors.text.accent : colors.text.primary}
          >
            {isOver
              ? t("over")
              : availability.isFull
                ? t("full")
                : t("spotsLeft", { count: availability.spotsLeft })}
          </Text>
          <Text variant="caption" color={colors.text.secondary}>
            {t("booked", { booked: event.booked, capacity: event.capacity })}
          </Text>
        </View>
      </Animated.View>

      <Animated.View entering={RISE[2]} style={[styles.card, shadows.card]}>
        <Text variant="titleS">{t("details")}</Text>
        <DetailRow
          icon={CalendarDays}
          label={t("when")}
          value={t("dateAtTime", { date, time })}
        />
        <DetailRow
          icon={MapPin}
          label={t("where")}
          value={[
            event.zone.name,
            event.zone.city.name,
            event.zone.city.country.name,
          ]
            .filter(Boolean)
            .join(", ")}
        />
        <DetailRow
          icon={Users}
          label={t("group")}
          value={t("groupSize", { count: event.capacity })}
        />
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: layout.cardGap,
    padding: layout.screenPadding,
    paddingBottom: spacing["3xl"],
  },
  hero: {
    alignItems: "center",
    gap: spacing.sm,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxl,
  },
  centeredText: {
    textAlign: "center",
  },
  card: {
    gap: spacing.md,
    padding: layout.cardPadding,
    borderRadius: radius.lg,
    backgroundColor: colors.background.card,
  },
  spots: {
    gap: spacing.xxs,
  },
});
