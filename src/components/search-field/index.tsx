import { Search, X } from "lucide-react-native";
import { useRef, useState } from "react";
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type LayoutChangeEvent,
  type TextInputInstance,
} from "react-native";
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  type SharedValue,
} from "react-native-reanimated";

import {
  colors,
  iconSize,
  iconStrokeWidth,
  radius,
  shadows,
  sizes,
  spacing,
  typography,
} from "@/theme";

export type SearchFieldProps = {
  value: string;
  onChangeText: (text: string) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 0 closed, 1 open: drives the field's growth, shared with what it covers. */
  progress: SharedValue<number>;
  /** Names the button and the field ("Search events"). */
  label: string;
  placeholder: string;
  closeLabel: string;
};

const BUTTON = sizes.roundButton;

/**
 * A magnifier that grows into a search field across the space it sits in, its right edge
 * fixed: tap it and the round button stretches into the field as the keyboard rises. The
 * cross clears the search and shrinks it back. Fills its parent, which sets the width it
 * grows to; only the field itself takes touches.
 */
export function SearchField({
  value,
  onChangeText,
  open,
  onOpenChange,
  progress,
  label,
  placeholder,
  closeLabel,
}: SearchFieldProps) {
  const input = useRef<TextInputInstance>(null);
  const [width, setWidth] = useState(0);

  const onLayout = (event: LayoutChangeEvent) =>
    setWidth(event.nativeEvent.layout.width);

  // Absolutely placed and with nothing laid out around it, so its width can animate
  // without moving anything else.
  const fieldStyle = useAnimatedStyle(() => {
    const value = progress.get();
    return {
      width: interpolate(value, [0, 1], [BUTTON, Math.max(width, BUTTON)]),
      backgroundColor: interpolateColor(
        value,
        [0, 1],
        [colors.background.chip, colors.background.card],
      ),
    };
  });
  const insideStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0.4, 1], [0, 1], "clamp"),
  }));

  const openField = () => onOpenChange(true);

  const close = () => {
    onChangeText("");
    input.current?.blur();
    onOpenChange(false);
  };

  return (
    <View style={styles.fill} pointerEvents="box-none" onLayout={onLayout}>
      <Animated.View style={[styles.field, open && shadows.card, fieldStyle]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityElementsHidden={open}
          importantForAccessibility={open ? "no-hide-descendants" : "auto"}
          onPress={open ? () => input.current?.focus() : openField}
          style={styles.icon}
        >
          <Search
            color={colors.icon.primary}
            size={iconSize.md}
            strokeWidth={iconStrokeWidth}
          />
        </Pressable>
        {/* Only there while open: a hidden field took the magnifier's touches on iOS. */}
        {open ? (
          <Animated.View style={[styles.inside, insideStyle]}>
            <TextInput
              ref={input}
              value={value}
              onChangeText={onChangeText}
              // Focused as it starts to grow: the keyboard rises with it.
              autoFocus
              onBlur={() => {
                // Nothing searched: nothing to keep open.
                if (value.trim() === "") onOpenChange(false);
              }}
              accessibilityLabel={label}
              placeholder={placeholder}
              placeholderTextColor={colors.text.tertiary}
              returnKeyType="search"
              autoCorrect={false}
              autoCapitalize="none"
              selectionColor={colors.text.primary}
              style={styles.input}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={closeLabel}
              onPress={close}
              hitSlop={spacing.sm}
              style={styles.icon}
            >
              <X
                color={colors.icon.secondary}
                size={iconSize.md}
                strokeWidth={iconStrokeWidth}
              />
            </Pressable>
          </Animated.View>
        ) : null}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    ...StyleSheet.absoluteFill,
    justifyContent: "center",
  },
  field: {
    position: "absolute",
    right: 0,
    height: BUTTON,
    borderRadius: radius.full,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
  },
  icon: {
    width: BUTTON,
    height: BUTTON,
    alignItems: "center",
    justifyContent: "center",
  },
  inside: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  input: {
    flex: 1,
    height: BUTTON,
    paddingVertical: 0,
    ...typography.callout,
    color: colors.text.primary,
    // The browser's focus ring: the open field already shows where the typing goes.
    outlineWidth: 0,
    outlineColor: "transparent",
  },
});
