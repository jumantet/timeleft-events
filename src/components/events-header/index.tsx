import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LocationTitle } from "@/components/location-title";
import { SearchField } from "@/components/search-field";
import { useCurrentCity } from "@/hooks/use-current-city";
import { useTranslate } from "@/lib/i18n";
import { layout, sizes, spacing } from "@/theme";

import { eventsHeaderTranslations } from "./i18n";

export type EventsHeaderProps = {
  search: string;
  onSearchChange: (search: string) => void;
};

/** A soft settle, no overshoot: the field arrives and stops. */
const SPRING = { duration: 400, dampingRatio: 1 };

/**
 * The home's header: the user's city (or the logo), and a magnifier that grows into the search
 * field over it. The city fades as the field covers it. With Reduce Motion the field appears
 * at once.
 */
export function EventsHeader({ search, onSearchChange }: EventsHeaderProps) {
  const t = useTranslate(eventsHeaderTranslations);
  const insets = useSafeAreaInsets();
  const city = useCurrentCity();
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(search !== "");
  const progress = useSharedValue(open ? 1 : 0);

  useEffect(() => {
    const target = open ? 1 : 0;
    progress.set(
      reduceMotion
        ? withTiming(target, { duration: 0 })
        : withSpring(target, SPRING),
    );
  }, [open, reduceMotion, progress]);

  const titleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0, 0.5], [1, 0], "clamp"),
  }));

  return (
    <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.row}>
        <Animated.View
          style={[styles.title, titleStyle]}
          accessibilityElementsHidden={open}
          importantForAccessibility={open ? "no-hide-descendants" : "auto"}
        >
          <LocationTitle city={city} />
        </Animated.View>
        <SearchField
          value={search}
          onChangeText={onSearchChange}
          open={open}
          onOpenChange={setOpen}
          progress={progress}
          label={t("search")}
          placeholder={t("placeholder")}
          closeLabel={t("close")}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: spacing.xs,
  },
  row: {
    minHeight: sizes.roundButton + spacing.sm,
    justifyContent: "center",
  },
  title: {
    // Clear of the magnifier.
    paddingRight: sizes.roundButton + spacing.sm,
  },
});
