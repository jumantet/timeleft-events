import { router, useLocalSearchParams } from "expo-router";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Users,
  type LucideIcon,
} from "lucide-react-native";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import Animated, { FadeInDown, ReduceMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { CategoryTile } from "@/components/category-tile";
import { ProgressBar } from "@/components/progress-bar";
import { Text } from "@/components/text";
import { useDateFormat } from "@/hooks/use-date-format";
import { useEventsFeed } from "@/hooks/use-events-feed";
import { useTranslate, type Translate } from "@/lib/i18n";
import {
  colors,
  gradients,
  iconSize,
  iconStrokeWidth,
  layout,
  radius,
  shadows,
  sizes,
  spacing,
} from "@/theme";
import type { TimeleftEvent } from "@/types/event";
import { getAvailability } from "@/utils/events/availability";
import {
  formatEventDate,
  formatEventLocation,
  formatEventTime,
  formatTypeName,
  getEventCategory,
  type DateFormat,
} from "@/utils/events/format-event";

import { eventScreenTranslations } from "./i18n";

type Messages = (typeof eventScreenTranslations)["en"];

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

/**
 * One event, to learn more about it before booking: what and when, how full it is, where and
 * how many people. Reads the feed the list already loaded (`useEventsFeed` shares its cache),
 * so opening an event needs no request; a link opened directly loads the feed first.
 */
export default function EventScreen() {
  const t = useTranslate(eventScreenTranslations);
  const { id } = useLocalSearchParams<{ id: string }>();
  // From the cache the list filled: refetching here would refresh the list behind this
  // screen, and going back would show it jump.
  const { data, error, refetch } = useEventsFeed({ refetchOnMount: false });
  const dateFormat = useDateFormat();
  const insets = useSafeAreaInsets();

  const event = data?.events.find((item) => item.id === id);

  return (
    <View style={[styles.screen, gradients.eventAmbient]}>
      <View style={[styles.topBar, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("back")}
          onPress={goBack}
          hitSlop={spacing.sm}
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}
        >
          <ArrowLeft
            color={colors.icon.primary}
            size={iconSize.lg}
            strokeWidth={iconStrokeWidth}
          />
        </Pressable>
      </View>

      {event ? (
        <EventDetails
          event={event}
          t={t}
          dateFormat={dateFormat}
          bottomInset={insets.bottom}
        />
      ) : data === undefined && !error ? (
        <View
          style={styles.centered}
          accessible
          accessibilityLabel={t("loading")}
          accessibilityState={{ busy: true }}
        >
          <ActivityIndicator color={colors.icon.secondary} />
        </View>
      ) : (
        <View style={styles.centered}>
          <Text style={styles.message}>
            {data === undefined ? t("loadError") : t("notFound")}
          </Text>
          {data === undefined ? (
            <Button label={t("retry")} onPress={() => refetch()} />
          ) : (
            <Button label={t("backToEvents")} onPress={goBack} />
          )}
        </View>
      )}
    </View>
  );
}

/** Back to the list; to it from a link opened directly, which has nothing to go back to. */
function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace("/");
}

function EventDetails({
  event,
  t,
  dateFormat,
  bottomInset,
}: {
  event: TimeleftEvent;
  t: Translate<Messages>;
  dateFormat: DateFormat;
  bottomInset: number;
}) {
  const category = getEventCategory(event.type);
  const type = category ? t(category) : formatTypeName(event.type);
  const date = formatEventDate(event.timestamp, dateFormat);
  const time = formatEventTime(event.timestamp, dateFormat);
  const availability = getAvailability(event);
  const scarce = availability.isFull || availability.isAlmostFull;

  return (
    <>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={RISE[0]} style={styles.hero}>
          <CategoryTile category={category} size="large" />
          <Text variant="displayL" accessibilityRole="header">
            {type}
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
              {availability.isFull
                ? t("full")
                : t("spotsLeft", { count: availability.spotsLeft })}
            </Text>
            <Text variant="caption" color={colors.text.secondary}>
              {t("booked", {
                booked: event.booked,
                capacity: event.capacity,
              })}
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

      <View
        style={[
          styles.dock,
          { paddingBottom: Math.max(bottomInset, spacing.lg) },
        ]}
      >
        <Button
          label={availability.isFull ? t("fullButton") : t("book")}
          disabled={availability.isFull}
          // Booking isn't part of this app yet: say so rather than do nothing.
          onPress={() => Alert.alert(t("bookingSoon"), t("bookingSoonMessage"))}
        />
      </View>
    </>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`${label}: ${value}`}
    >
      <View style={styles.rowIcon}>
        <Icon
          color={colors.icon.primary}
          size={iconSize.md}
          strokeWidth={iconStrokeWidth}
        />
      </View>
      <View style={styles.rowText}>
        <Text variant="caption" color={colors.text.secondary}>
          {label}
        </Text>
        <Text variant="callout">{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  topBar: {
    paddingHorizontal: layout.screenPadding,
  },
  back: {
    width: sizes.roundButton,
    height: sizes.roundButton,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.5,
  },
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
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  rowIcon: {
    width: sizes.roundButton,
    height: sizes.roundButton,
    borderRadius: radius.md,
    backgroundColor: colors.background.callout,
    alignItems: "center",
    justifyContent: "center",
  },
  rowText: {
    flex: 1,
    gap: spacing.xxs,
  },
  dock: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.md,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.lg,
    padding: layout.screenPadding,
  },
  message: {
    textAlign: "center",
  },
});
