import { Tabs } from "expo-router";

import { LocationTitle } from "@/components/location-title";
import { useClientOnlyValue } from "@/hooks/use-client-only-value";
import { useCurrentCity } from "@/hooks/use-current-city";
import { useTranslate } from "@/lib/i18n";
import { eventsScreenTranslations } from "@/screens/events/i18n";
import { layout } from "@/theme";

/**
 * The app has a single tab for now, so no tab bar is rendered, on any platform. The navigator
 * stays: a second tab only needs a screen and the `tabBar` prop removed.
 */
export default function TabLayout() {
  const t = useTranslate(eventsScreenTranslations);

  return (
    <Tabs
      tabBar={renderNoTabBar}
      screenOptions={{
        headerTitleAlign: "left",
        headerTitleContainerStyle: { marginHorizontal: layout.screenPadding },
        headerShadowVisible: false,
        // Disable the static render of the header on web
        // to prevent a hydration error in React Navigation v6.
        headerShown: useClientOnlyValue(false, true),
      }}
    >
      {/* `title` is the web page's title; the header shows the user's city or the logo. */}
      <Tabs.Screen
        name="index"
        options={{ title: t("title"), headerTitle: renderLocationTitle }}
      />
    </Tabs>
  );
}

function CurrentLocationTitle() {
  return <LocationTitle city={useCurrentCity()} />;
}

const renderNoTabBar = () => null;
const renderLocationTitle = () => <CurrentLocationTitle />;
