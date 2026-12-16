import type { Locale } from "expo-localization";

/** The device's languages in tests: English unless a test sets it. Used by the mock below. */
export const deviceLocales: { current: Partial<Locale>[] } = {
  current: [{ languageTag: "en-US", languageCode: "en" }],
};

export function setDeviceLanguage(languageTag: string) {
  deviceLocales.current = [
    { languageTag, languageCode: languageTag.split("-")[0] },
  ];
}
