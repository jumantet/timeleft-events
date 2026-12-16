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

afterEach(() => {
  setDeviceLanguage("en-US");
});
