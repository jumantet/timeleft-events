import { MapPin } from "lucide-react-native";
import { StyleSheet, View } from "react-native";

import { Text } from "@/components/text";
import { TimeleftLogo } from "@/components/timeleft-logo";
import { useTranslate } from "@/lib/i18n";
import { colors, iconSize, iconStrokeWidth, spacing } from "@/theme";

import { locationTitleTranslations } from "./i18n";

export type LocationTitleProps = {
  /** The user's city; `null` or `undefined` (not known, declined, still resolving) shows the logo. */
  city: string | null | undefined;
};

/** The screen title: the user's city with a pin, like Timeleft's city header, or the logo. */
export function LocationTitle({ city }: LocationTitleProps) {
  const t = useTranslate(locationTitleTranslations);

  if (!city) {
    return (
      <View accessibilityRole="header">
        <TimeleftLogo height={22} />
      </View>
    );
  }

  return (
    <View
      style={styles.row}
      accessible
      accessibilityRole="header"
      accessibilityLabel={t("currentCity", { city })}
    >
      <Text variant="displayM" numberOfLines={1} style={styles.city}>
        {city}
      </Text>
      <MapPin
        color={colors.icon.primary}
        size={iconSize.md}
        strokeWidth={iconStrokeWidth}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  city: {
    flexShrink: 1,
  },
});
