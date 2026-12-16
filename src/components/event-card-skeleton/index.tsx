import { useEffect, useState } from "react";
import {
  Animated,
  Easing,
  StyleSheet,
  View,
  type DimensionValue,
} from "react-native";

import { useReduceMotion } from "@/hooks/use-reduce-motion";
import {
  colors,
  layout,
  radius,
  shadows,
  sizes,
  spacing,
  typography,
} from "@/theme";

const PULSE_DURATION = 800;

/**
 * The shape of an `EventCard` while events load: same size and layout, so nothing jumps when the
 * cards arrive. Pulses unless the user reduces motion. Hidden from screen readers: the screen
 * says it is loading.
 */
export function EventCardSkeleton() {
  const reduceMotion = useReduceMotion();
  const [opacity] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (reduceMotion) return;
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.5,
          duration: PULSE_DURATION,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: PULSE_DURATION,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    pulse.start();
    return () => {
      pulse.stop();
      opacity.setValue(1);
    };
  }, [opacity, reduceMotion]);

  return (
    <View
      style={[styles.card, shadows.card]}
      testID="event-card-skeleton"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View style={[styles.content, { opacity }]}>
        <View style={styles.header}>
          <View style={styles.tile} />
          <View style={styles.details}>
            <Line lineHeight={typography.titleS.lineHeight} width="70%" />
            <Line lineHeight={typography.callout.lineHeight} width="45%" />
            <Line lineHeight={typography.caption.lineHeight} width="55%" />
          </View>
          <View style={styles.arrow} />
        </View>
        <View style={styles.footer}>
          <View style={styles.bar} />
          <Line lineHeight={typography.label.lineHeight} width={72} />
        </View>
      </Animated.View>
    </View>
  );
}

/** A text line's box, with a bar the height of its letters. */
function Line({
  lineHeight = 16,
  width,
}: {
  lineHeight: number | undefined;
  width: DimensionValue;
}) {
  return (
    <View style={{ height: lineHeight, width, justifyContent: "center" }}>
      <View style={[styles.block, { height: Math.round(lineHeight * 0.7) }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: layout.cardPadding,
    borderRadius: radius.lg,
    backgroundColor: colors.background.card,
  },
  content: {
    gap: spacing.md,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  tile: {
    width: sizes.iconTile,
    height: sizes.iconTile,
    borderRadius: radius.md,
    backgroundColor: colors.background.chip,
  },
  details: {
    flex: 1,
    gap: spacing.xxs,
  },
  arrow: {
    width: sizes.roundButtonSmall,
    height: sizes.roundButtonSmall,
    borderRadius: radius.full,
    backgroundColor: colors.background.chip,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  bar: {
    flex: 1,
    height: 6,
    borderRadius: radius.full,
    backgroundColor: colors.background.chip,
  },
  block: {
    borderRadius: radius.sm,
    backgroundColor: colors.background.chip,
  },
});
