import { afterEach, jest } from "@jest/globals";

import { setDeviceLanguage } from "./localization";

// The device's language comes from `setDeviceLanguage`, so a test can switch to French.
jest.mock("expo-localization", () => {
  const actual =
    jest.requireActual<typeof import("expo-localization")>("expo-localization");
  const { deviceLocales } =
    jest.requireActual<typeof import("./localization")>("./localization");
  return {
    ...actual,
    useLocales: () => deviceLocales.current,
    getLocales: () => deviceLocales.current,
  };
});

// No native safe area in Jest: the library's mock gives every screen the same insets.
jest.mock(
  "react-native-safe-area-context",
  () =>
    jest.requireActual<{ default: object }>(
      "react-native-safe-area-context/jest/mock",
    ).default,
);

afterEach(() => {
  setDeviceLanguage("en-US");
});
