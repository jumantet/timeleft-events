import { Tabs } from "expo-router";
import { House } from "lucide-react-native";

import { useClientOnlyValue } from "@/components/useClientOnlyValue";
import { colors, iconSize, iconStrokeWidth, typography } from "@/theme";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.icon.primary,
        tabBarInactiveTintColor: colors.icon.secondary,
        tabBarStyle: {
          backgroundColor: colors.background.app,
          borderTopWidth: 0,
        },
        tabBarLabelStyle: typography.tab,
        headerTitleStyle: typography.nav,
        headerShadowVisible: false,
        // Disable the static render of the header on web
        // to prevent a hydration error in React Navigation v6.
        headerShown: useClientOnlyValue(false, true),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Events",
          tabBarIcon: ({ color }) => (
            <House
              color={color}
              size={iconSize.lg}
              strokeWidth={iconStrokeWidth}
            />
          ),
        }}
      />
    </Tabs>
  );
}
