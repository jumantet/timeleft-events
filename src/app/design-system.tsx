import {
  ArrowRight,
  Bell,
  Coffee,
  Footprints,
  Utensils,
  Wine,
} from "lucide-react-native";
import type { ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

import { Text } from "@/components/text";
import {
  categoryColors,
  colors,
  gradients,
  iconSize,
  iconStrokeWidth,
  layout,
  palette,
  radius,
  shadows,
  sizes,
  spacing,
  typography,
  type EventCategory,
  type TypographyVariant,
} from "@/theme";

const categoryIcons = {
  dinner: Utensils,
  drinks: Wine,
  run: Footprints,
  coffee: Coffee,
};

/** Every token on one screen, to compare with the Timeleft reference screens. */
export default function DesignSystemScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Section title="Palette">
        <View style={styles.swatches}>
          {Object.entries(palette).map(([name, value]) => (
            <View key={name} style={styles.swatch}>
              <View style={[styles.swatchColor, { backgroundColor: value }]} />
              <Text variant="caption">{name}</Text>
              <Text variant="caption" color={colors.text.secondary}>
                {value}
              </Text>
            </View>
          ))}
        </View>
      </Section>

      <Section title="Typography">
        {(Object.keys(typography) as TypographyVariant[]).map((variant) => (
          <Text key={variant} variant={variant}>
            {variant} · Dinner in Singapore
          </Text>
        ))}
      </Section>

      <Section title="Categories">
        <View style={styles.row}>
          {(Object.keys(categoryColors) as EventCategory[]).map((category) => {
            const Icon = categoryIcons[category];
            return (
              <View key={category} style={styles.center}>
                <View
                  style={[
                    styles.iconTile,
                    { backgroundColor: categoryColors[category].tile },
                  ]}
                >
                  <Icon
                    color={categoryColors[category].icon}
                    size={iconSize.xl}
                    strokeWidth={2.25}
                  />
                </View>
                <Text variant="caption">{category}</Text>
              </View>
            );
          })}
        </View>
      </Section>

      <Section title="Card, buttons, chips">
        <View style={[styles.card, shadows.card]}>
          <View style={styles.cardRow}>
            <View
              style={[
                styles.iconTile,
                { backgroundColor: categoryColors.dinner.tile },
              ]}
            >
              <Utensils
                color={categoryColors.dinner.icon}
                size={iconSize.xl}
                strokeWidth={2.25}
              />
            </View>
            <View style={styles.flex}>
              <Text variant="titleS">Wednesday, July 29</Text>
              <Text variant="callout">Dinner</Text>
              <Text variant="caption" color={colors.text.secondary}>
                7:00 PM
              </Text>
            </View>
            <View style={styles.roundButton}>
              <ArrowRight
                color={colors.icon.inverse}
                size={iconSize.sm}
                strokeWidth={2.25}
              />
            </View>
          </View>
        </View>
        <View style={[styles.button, gradients.primaryButton]}>
          <Text variant="bodyStrong" color={colors.text.inverse}>
            Confirm presence
          </Text>
        </View>
        <View style={[styles.button, styles.secondaryButton]}>
          <Text variant="bodyStrong" color={colors.text.destructive}>
            Cancel presence
          </Text>
        </View>
        <View
          style={[styles.button, { backgroundColor: colors.action.disabled }]}
        >
          <Text variant="bodyStrong" color={colors.text.disabled}>
            Continue
          </Text>
        </View>
        <View style={styles.row}>
          {["Coffee", "Dinner", "Drinks", "Run"].map((label) => (
            <View key={label} style={styles.chip}>
              <Text variant="label">{label}</Text>
            </View>
          ))}
          <View style={[styles.roundButtonLarge, shadows.card]}>
            <Bell
              color={colors.icon.primary}
              size={iconSize.md}
              strokeWidth={iconStrokeWidth}
            />
          </View>
        </View>
        <View style={[styles.gradientBorder, gradients.brand]}>
          <View style={styles.pill}>
            <Text variant="label">Starts in 57:50</Text>
          </View>
        </View>
      </Section>

      <Section title="Gradients">
        {Object.entries(gradients).map(([name, gradient]) => (
          <View key={name} style={[styles.gradient, gradient]}>
            <Text
              variant="label"
              color={name === "primaryButton" ? colors.text.inverse : undefined}
            >
              {name}
            </Text>
          </View>
        ))}
      </Section>

      <Section title="Radius">
        <View style={styles.row}>
          {Object.entries(radius).map(([name, value]) => (
            <View key={name} style={styles.center}>
              <View style={[styles.radiusSample, { borderRadius: value }]} />
              <Text variant="caption">
                {name} {value === radius.full ? "" : value}
              </Text>
            </View>
          ))}
        </View>
      </Section>

      <Section title="Spacing">
        {Object.entries(spacing).map(([name, value]) => (
          <View key={name} style={styles.cardRow}>
            <Text variant="caption" style={styles.spacingLabel}>
              {name} {value}
            </Text>
            <View style={[styles.spacingBar, { width: value }]} />
          </View>
        ))}
      </Section>
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text variant="titleM">{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.background.app },
  content: {
    padding: layout.screenPadding,
    gap: layout.sectionGap,
    paddingBottom: spacing["6xl"],
  },
  section: { gap: spacing.md },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.sm,
  },
  center: { alignItems: "center", gap: spacing.xs },
  flex: { flex: 1 },
  swatches: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
  swatch: { width: 84, gap: spacing.xxs },
  swatchColor: {
    height: 48,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  iconTile: {
    width: sizes.iconTile,
    height: sizes.iconTile,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    backgroundColor: colors.background.card,
    borderRadius: radius.lg,
    padding: layout.cardPadding,
  },
  cardRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  roundButton: {
    width: sizes.roundButtonSmall,
    height: sizes.roundButtonSmall,
    borderRadius: radius.full,
    backgroundColor: colors.action.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  roundButtonLarge: {
    width: sizes.roundButton,
    height: sizes.roundButton,
    borderRadius: radius.full,
    backgroundColor: colors.background.card,
    alignItems: "center",
    justifyContent: "center",
  },
  button: {
    height: sizes.button,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButton: {
    backgroundColor: colors.background.card,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  chip: {
    height: sizes.chip,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    backgroundColor: colors.background.chip,
    justifyContent: "center",
  },
  gradientBorder: {
    alignSelf: "flex-start",
    padding: 1.5,
    borderRadius: radius.full,
  },
  pill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    backgroundColor: colors.background.card,
  },
  gradient: {
    height: 64,
    borderRadius: radius.lg,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  radiusSample: {
    width: 56,
    height: 56,
    backgroundColor: colors.background.card,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  spacingLabel: { width: 64 },
  spacingBar: {
    height: 12,
    backgroundColor: palette.orange500,
    borderRadius: 2,
  },
});
