import { describe, expect, it } from "@jest/globals";

import { createTranslate, defineTranslations, toLanguage } from "./i18n";

const translations = defineTranslations({
  en: {
    greeting: "Hello %{name}",
    seats: { one: "%{count} seat", other: "%{count} seats" },
  },
  fr: {
    greeting: "Bonjour %{name}",
    seats: { one: "%{count} place", other: "%{count} places" },
  },
});

describe("toLanguage", () => {
  it("keeps a supported language", () => {
    expect(toLanguage("fr")).toBe("fr");
  });

  it.each([["de"], [null], [undefined]])(
    "falls back to English for %p",
    (languageCode) => {
      expect(toLanguage(languageCode)).toBe("en");
    },
  );
});

describe("createTranslate", () => {
  it("fills in the parameters", () => {
    expect(
      createTranslate(translations, "fr")("greeting", { name: "Julie" }),
    ).toBe("Bonjour Julie");
  });

  it.each([
    [0, "0 seats"],
    [1, "1 seat"],
    [2, "2 seats"],
  ])("uses the English plural for %i", (count, text) => {
    expect(createTranslate(translations, "en")("seats", { count })).toBe(text);
  });

  it.each([
    [0, "0 place"],
    [1, "1 place"],
    [2, "2 places"],
  ])("uses the French plural for %i, where zero is singular", (count, text) => {
    expect(createTranslate(translations, "fr")("seats", { count })).toBe(text);
  });

  it("returns the same function for the same strings and language", () => {
    expect(createTranslate(translations, "en")).toBe(
      createTranslate(translations, "en"),
    );
  });
});
