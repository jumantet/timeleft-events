import { router, Stack } from "expo-router";
import { StyleSheet, View } from "react-native";

import { ScreenMessage } from "@/components/screen-message";
import { useTranslate } from "@/lib/i18n";
import { colors } from "@/theme";

import { notFoundScreenTranslations } from "./i18n";

/** A link to a screen the app doesn't have: says so, with the way home. */
export default function NotFoundScreen() {
  const t = useTranslate(notFoundScreenTranslations);
  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: t("title") }} />
      <ScreenMessage
        message={t("message")}
        action={{ label: t("home"), onPress: () => router.replace("/") }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background.app,
  },
});
