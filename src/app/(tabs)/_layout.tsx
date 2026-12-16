import { Tabs } from "expo-router";

import { useClientOnlyValue } from "@/components/useClientOnlyValue";
import { typography } from "@/theme";

/**
 * The app has a single tab for now, so the tab bar is hidden; the navigator stays so a
 * second tab only needs a screen and `tabBarStyle` back.
 */
export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarStyle: { display: "none" },
        headerTitleStyle: typography.nav,
        headerShadowVisible: false,
        // Disable the static render of the header on web
        // to prevent a hydration error in React Navigation v6.
        headerShown: useClientOnlyValue(false, true),
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Events" }} />
    </Tabs>
  );
}
