import { StyleSheet, View } from "react-native";

import { CATEGORY_ICONS } from "@/components/category-tile";
import { FilterChip } from "@/components/filter-chip";
import { useCategoryName } from "@/hooks/use-event-type-name";
import { useTranslate } from "@/lib/i18n";
import { spacing, type EventCategory } from "@/theme";
import { PERIODS, toggle, type DatePeriod } from "@/utils/events/filter-events";

import { eventFiltersTranslations } from "./i18n";

export type EventFiltersProps = {
  /** The picked date range, or `null` for every date. */
  period: DatePeriod | null;
  onPeriodChange: (period: DatePeriod | null) => void;
  /** The categories to offer, from `getCategoryOptions`. */
  categories: readonly EventCategory[];
  /** The picked ones. */
  selected: readonly EventCategory[];
  onChange: (selected: EventCategory[]) => void;
};

/**
 * Two rows of chips. The date chips (Today, This week, This month, Past) pick one at a time;
 * tapping the picked one again shows everything still ahead. The category chips below combine: several can
 * be on at once. Both rows wrap at large text sizes.
 */
export function EventFilters({
  period,
  onPeriodChange,
  categories,
  selected,
  onChange,
}: EventFiltersProps) {
  const t = useTranslate(eventFiltersTranslations);
  const categoryName = useCategoryName();

  return (
    <View style={styles.filters} accessibilityLabel={t("filters")}>
      <View
        style={styles.row}
        accessibilityRole="radiogroup"
        accessibilityLabel={t("dates")}
      >
        {PERIODS.map((option) => (
          <FilterChip
            key={option}
            role="radio"
            label={t(option)}
            selected={period === option}
            onPress={() => onPeriodChange(period === option ? null : option)}
          />
        ))}
      </View>
      <View style={styles.row}>
        {categories.map((category) => (
          <FilterChip
            key={category}
            icon={CATEGORY_ICONS[category]}
            label={categoryName(category)}
            selected={selected.includes(category)}
            onPress={() => onChange(toggle(selected, category))}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  filters: {
    gap: spacing.sm,
    paddingTop: spacing.md,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
});
