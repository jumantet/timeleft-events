import * as Haptics from "expo-haptics";
import { useState } from "react";
import { Alert, Platform, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { Text } from "@/components/text";
import { useTranslate } from "@/lib/i18n";
import { colors, layout, spacing } from "@/theme";
import type { TimeleftEvent } from "@/types/event";
import { getAvailability } from "@/utils/events/availability";

import { bookingBarTranslations } from "./i18n";

export type BookingBarProps = {
  event: TimeleftEvent;
  /** Over by the clock even when the feed still calls it upcoming. */
  isOver: boolean;
};

/**
 * The bar under the event: book it, join its waitlist once full, or nothing to do once over.
 * The waitlist is kept on the screen until booking reaches the API, where the user's place in
 * the queue will live.
 */
export function BookingBar({ event, isOver }: BookingBarProps) {
  const t = useTranslate(bookingBarTranslations);
  const insets = useSafeAreaInsets();
  const [waitlisted, setWaitlisted] = useState(false);
  const { isFull } = getAvailability(event);

  const toggleWaitlist = () => {
    if (Platform.OS !== "web") {
      void Haptics.notificationAsync(
        waitlisted
          ? Haptics.NotificationFeedbackType.Warning
          : Haptics.NotificationFeedbackType.Success,
      );
    }
    setWaitlisted(!waitlisted);
  };

  return (
    <View
      style={[
        styles.bar,
        { paddingBottom: Math.max(insets.bottom, spacing.lg) },
      ]}
    >
      {waitlisted ? (
        <Text
          variant="caption"
          color={colors.text.secondary}
          style={styles.note}
          accessibilityLiveRegion="polite"
        >
          {t("waitlistJoined")}
        </Text>
      ) : null}
      {isOver ? (
        <Button label={t("overButton")} disabled onPress={() => {}} />
      ) : isFull ? (
        <Button
          label={waitlisted ? t("leaveWaitlist") : t("joinWaitlist")}
          onPress={toggleWaitlist}
        />
      ) : (
        <Button
          label={t("book")}
          // Booking isn't part of this app yet: say so rather than do nothing.
          onPress={() => Alert.alert(t("bookingSoon"), t("bookingSoonMessage"))}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    gap: spacing.sm,
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.md,
  },
  note: {
    textAlign: "center",
  },
});
