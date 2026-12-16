import {
  CalendarDays,
  Coffee,
  Footprints,
  Utensils,
  Wine,
  type LucideIcon,
} from "lucide-react-native";
import { StyleSheet, View } from "react-native";

import {
  categoryColors,
  colors,
  iconSize,
  radius,
  sizes,
  type EventCategory,
} from "@/theme";

/** Each category's icon, shared by the tile and the filter chip. */
export const CATEGORY_ICONS: Record<EventCategory, LucideIcon> = {
  dinner: Utensils,
  drinks: Wine,
  run: Footprints,
  coffee: Coffee,
};

export type CategoryTileProps = {
  /** `null` for a type the design system has no category for: a neutral tile. */
  category: EventCategory | null;
  /** `large` for a screen's hero; `medium` in a card. */
  size?: "medium" | "large";
};

/** The category's icon on its pale tile. Decorative: the text next to it names the category. */
export function CategoryTile({ category, size = "medium" }: CategoryTileProps) {
  const large = size === "large";
  const Icon = category ? CATEGORY_ICONS[category] : CalendarDays;
  const tint = category
    ? categoryColors[category]
    : { icon: colors.icon.secondary, tile: colors.background.chip };

  return (
    <View
      style={[
        styles.tile,
        large && styles.large,
        { backgroundColor: tint.tile },
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Icon
        color={tint.icon}
        size={large ? LARGE_ICON : iconSize.xl}
        strokeWidth={large ? 2 : 2.25}
      />
    </View>
  );
}

/** The hero tile is twice the card's, its icon in proportion. */
const LARGE_ICON = iconSize.xl * 1.6;

const styles = StyleSheet.create({
  tile: {
    width: sizes.iconTile,
    height: sizes.iconTile,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  large: {
    width: sizes.iconTile * 1.6,
    height: sizes.iconTile * 1.6,
    borderRadius: radius.lg,
  },
});
