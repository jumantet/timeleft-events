import { Tabs } from "expo-router";

import { useTranslate } from "@/lib/i18n";
import { eventsScreenTranslations } from "@/screens/events/i18n";

/**
 * The app has a single tab for now, so no tab bar is rendered, on any platform. The navigator
 * stays: a second tab only needs a screen and the `tabBar` prop removed.
 */
export default function TabLayout() {
  const t = useTranslate(eventsScreenTranslations);

  return (
    <Tabs tabBar={renderNoTabBar}>
      <Tabs.Screen
        name="index"
        // `title` is the web page's title. The screen draws its own header: the city, and
        // the search that grows over it.
        options={{ title: t("title"), headerShown: false }}
      />
    </Tabs>
  );
}

const renderNoTabBar = () => null;
