import { useFonts } from "expo-font";
import { DefaultTheme, Stack, ThemeProvider, type Theme } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import "react-native-reanimated";

import { colors, fontAssets } from "@/theme";

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from "expo-router";

export const unstable_settings = {
  anchor: "(tabs)",
};

// Keep the splash screen until the fonts are loaded.
SplashScreen.preventAutoHideAsync();

/** Light only: Timeleft has no dark mode. */
const navigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.action.primary,
    background: colors.background.app,
    card: colors.background.app,
    text: colors.text.primary,
    border: colors.border.subtle,
  },
};

export default function RootLayout() {
  const [loaded, error] = useFonts(fontAssets);

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <ThemeProvider value={navigationTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="design-system"
          options={{ title: "Design system" }}
        />
      </Stack>
    </ThemeProvider>
  );
}
