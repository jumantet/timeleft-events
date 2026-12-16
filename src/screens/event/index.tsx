import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { BackButton } from "@/components/back-button";
import { ScreenMessage } from "@/components/screen-message";
import { ShareEventButton } from "@/components/share-event-button";
import { TopBar } from "@/components/top-bar";
import { useEventsFeed } from "@/hooks/use-events-feed";
import { useTranslate } from "@/lib/i18n";
import { colors, gradients } from "@/theme";
import { goBack } from "@/utils/navigation";

import { BookingBar } from "./components/booking-bar";
import { EventDetails } from "./components/details";
import { eventScreenTranslations } from "./i18n";

/**
 * One event, to learn more about it before booking. Reads the feed the list already loaded
 * (`useEventsFeed` shares its cache), so opening an event needs no request; a link opened
 * directly loads the feed first.
 */
export default function EventScreen() {
  const t = useTranslate(eventScreenTranslations);
  const { id } = useLocalSearchParams<{ id: string }>();
  // From the cache the list filled: refetching here would refresh the list behind this
  // screen, and going back would show it jump.
  const { data, error, refetch } = useEventsFeed({ refetchOnMount: false });
  // Read once when the screen opens: an event can be over by the clock while the feed still
  // calls it upcoming.
  const [openedAt] = useState(Date.now);

  const event = data?.events.find((item) => item.id === id);
  const isOver =
    event !== undefined &&
    (event.status === "past" || event.timestamp < openedAt);

  let content;
  if (event) {
    content = (
      <>
        <EventDetails event={event} isOver={isOver} />
        <BookingBar event={event} isOver={isOver} />
      </>
    );
  } else if (data === undefined && !error) {
    content = (
      <View
        style={styles.loading}
        accessible
        accessibilityLabel={t("loading")}
        accessibilityState={{ busy: true }}
      >
        <ActivityIndicator color={colors.icon.secondary} />
      </View>
    );
  } else if (data === undefined) {
    content = (
      <ScreenMessage
        message={t("loadError")}
        action={{ label: t("retry"), onPress: () => refetch() }}
      />
    );
  } else {
    content = (
      <ScreenMessage
        message={t("notFound")}
        action={{ label: t("backToEvents"), onPress: goBack }}
      />
    );
  }

  return (
    <View style={[styles.screen, gradients.eventAmbient]}>
      <TopBar
        left={<BackButton />}
        right={event ? <ShareEventButton event={event} /> : null}
      />
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
