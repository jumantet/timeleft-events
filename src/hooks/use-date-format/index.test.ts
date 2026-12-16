import { describe, expect, it, jest } from "@jest/globals";
import { renderHook } from "@testing-library/react-native";
import type { Calendar } from "expo-localization";

import { setDeviceLanguage } from "../../../test/localization";

import { useDateFormat } from ".";

const calendar: { current: Partial<Calendar> } = {
  current: { timeZone: "Europe/Paris", uses24hourClock: true, firstWeekday: 2 },
};

jest.mock("expo-localization", () => {
  const { deviceLocales } = jest.requireActual<
    typeof import("../../../test/localization")
  >("../../../test/localization");
  return {
    useLocales: () => deviceLocales.current,
    useCalendars: () => [calendar.current],
  };
});

describe("useDateFormat", () => {
  it("reads the device's locale, time zone, clock and first weekday", async () => {
    setDeviceLanguage("fr-FR");
    const { result } = await renderHook(() => useDateFormat());

    expect(result.current).toEqual({
      locale: "fr-FR",
      timeZone: "Europe/Paris",
      hour12: false,
      firstWeekday: 2,
    });
  });

  it("leaves to the locale what the device doesn't say", async () => {
    calendar.current = {
      timeZone: null,
      uses24hourClock: null,
      firstWeekday: null,
    };
    const { result } = await renderHook(() => useDateFormat());

    expect(result.current).toEqual({
      locale: "en-US",
      timeZone: undefined,
      hour12: undefined,
      firstWeekday: undefined,
    });
  });

  it("stays the same object between renders", async () => {
    const { result, rerender } = await renderHook(() => useDateFormat());
    const first = result.current;

    await rerender(undefined);

    expect(result.current).toBe(first);
  });
});
