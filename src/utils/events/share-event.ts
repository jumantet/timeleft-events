import * as Clipboard from "expo-clipboard";
import * as Linking from "expo-linking";
import { Platform, Share } from "react-native";

/**
 * The link that opens an event in the app: `timeleftevents://event/<id>` in a build,
 * `exp://…/--/event/<id>` in Expo Go, the site's own URL on the web. Expo Router opens it on
 * the event's screen.
 */
export function eventLink(id: string): string {
  return Linking.createURL(`/event/${encodeURIComponent(id)}`);
}

/** How sharing went: through the share sheet, or the link copied where there is none. */
export type ShareResult = "shared" | "dismissed" | "copied";

/**
 * Opens the system share sheet with the message `compose` writes around the event's link. The
 * link stays inside the text: given apart, iOS previews the bare link and drops the words. A
 * browser without a share sheet copies the link instead.
 */
export async function shareEvent(
  id: string,
  compose: (url: string) => string,
): Promise<ShareResult> {
  const url = eventLink(id);
  try {
    const result = await Share.share({ message: compose(url) });
    return result.action === Share.dismissedAction ? "dismissed" : "shared";
  } catch (error) {
    if (Platform.OS !== "web") throw error;
    await Clipboard.setStringAsync(url);
    return "copied";
  }
}
