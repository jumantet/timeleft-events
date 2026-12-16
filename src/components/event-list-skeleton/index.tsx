import { ScrollView, StyleSheet } from "react-native";

import { EventCardSkeleton } from "@/components/event-card-skeleton";
import { useTranslate } from "@/lib/i18n";
import { layout, spacing } from "@/theme";

import { eventListSkeletonTranslations } from "./i18n";

const SKELETON_KEYS = Array.from(
  { length: 10 },
  (_, index) => `skeleton-${index}`,
);

/** Ten card skeletons standing in for the list while its first load runs. */
export function EventListSkeleton() {
  const t = useTranslate(eventListSkeletonTranslations);
  return (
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
}

const styles = StyleSheet.create({
  skeletons: {
    gap: layout.cardGap,
    padding: layout.screenPadding,
    paddingTop: spacing.xl,
  },
});
