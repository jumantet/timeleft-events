import { describe, expect, it } from "@jest/globals";
import { renderHook } from "@testing-library/react-native";

import { setDeviceLanguage } from "../../../test/localization";

import { typeNamesInEveryLanguage, useEventTypeName } from ".";

describe("useEventTypeName", () => {
  it("names a known type in the device's language", async () => {
    setDeviceLanguage("fr-FR");
    const { result } = await renderHook(() => useEventTypeName());

    expect(result.current("drinks")).toBe("Apéro");
    setDeviceLanguage("en-US");
  });

  it("keeps the feed's name for a type the app doesn't know, capitalized", async () => {
    const { result } = await renderHook(() => useEventTypeName());

    expect(result.current("brunch")).toBe("Brunch");
  });
});

describe("typeNamesInEveryLanguage", () => {
  it("gives a known type's name in every language, for search", () => {
    expect(typeNamesInEveryLanguage("dinner")).toEqual(["Dinner", "Dîner"]);
  });

  it("gives nothing for a type the app doesn't know", () => {
    expect(typeNamesInEveryLanguage("brunch")).toEqual([]);
  });
});
