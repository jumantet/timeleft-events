import { describe, expect, it } from "@jest/globals";

import {
  formatEventDate,
  formatEventLocation,
  formatEventTime,
  formatShortDate,
  formatTypeName,
  getEventCategory,
} from "./format-event";

const city = { id: 1, name: "Paris", country: { id: 1, name: "France" } };

describe("getEventCategory", () => {
  it.each([
    ["dinner", "dinner"],
    ["drink", "drinks"],
    ["run", "run"],
    ["coffee", "coffee"],
  ])('maps the "%s" type to the %s category', (type, category) => {
    expect(getEventCategory(type)).toBe(category);
  });

  it("has no category for a type the design system does not cover", () => {
    expect(getEventCategory("brunch")).toBeNull();
  });
});

describe("formatTypeName", () => {
  it("capitalizes a type without a category", () => {
    expect(formatTypeName("brunch")).toBe("Brunch");
  });
});

describe("formatEventLocation", () => {
  it("writes the zone, then the city", () => {
    expect(formatEventLocation({ id: 2, name: "Le Marais", city })).toBe(
      "Le Marais, Paris",
    );
  });

  it("writes the city alone when the zone has no name", () => {
    expect(formatEventLocation({ id: 2, name: null, city })).toBe("Paris");
  });
});

describe("formatEventDate", () => {
  const now = Date.UTC(2026, 11, 16, 12);
  const usEnglish = { locale: "en-US", timeZone: "UTC" };

  it("leaves the year out when it is the current one", () => {
    expect(formatEventDate(Date.UTC(2026, 6, 29, 18), usEnglish, now)).toBe(
      "Wednesday, July 29",
    );
  });

  it("writes the year of an event in another year", () => {
    expect(formatEventDate(Date.UTC(2027, 8, 26, 18), usEnglish, now)).toBe(
      "Sunday, September 26, 2027",
    );
  });

  it("follows the user locale, capitalized as a title", () => {
    const date = formatEventDate(
      Date.UTC(2027, 8, 26, 18),
      { locale: "fr-FR", timeZone: "UTC" },
      now,
    );

    expect(date).toBe("Dimanche 26 septembre 2027");
  });

  it("uses the day in the given time zone", () => {
    const lateEvening = Date.UTC(2026, 6, 29, 23, 30);

    expect(
      formatEventDate(
        lateEvening,
        { locale: "en-US", timeZone: "Europe/Paris" },
        now,
      ),
    ).toBe("Thursday, July 30");
  });
});

describe("formatEventTime", () => {
  const summerEvening = Date.UTC(2026, 6, 29, 18);

  it("writes the time in the given time zone, without naming it", () => {
    expect(
      formatEventTime(summerEvening, {
        locale: "en-US",
        timeZone: "Europe/Paris",
      }),
    ).toMatch(/^8:00\sPM$/);
  });

  it("follows the user locale", () => {
    expect(
      formatEventTime(summerEvening, {
        locale: "fr-FR",
        timeZone: "Europe/Paris",
      }),
    ).toBe("20:00");
  });

  it("follows the device 24-hour setting over the locale", () => {
    expect(
      formatEventTime(summerEvening, {
        locale: "en-US",
        timeZone: "Europe/Paris",
        hour12: false,
      }),
    ).toBe("20:00");
  });
});

describe("formatShortDate", () => {
  const now = Date.UTC(2026, 11, 16, 12);

  it("writes the day and month in the user locale", () => {
    expect(
      formatShortDate(
        Date.UTC(2026, 11, 21),
        { locale: "fr-FR", timeZone: "UTC" },
        now,
      ),
    ).toBe("21 décembre");
  });

  it("adds the year when it is not the current one", () => {
    expect(
      formatShortDate(
        Date.UTC(2027, 0, 4),
        { locale: "en-US", timeZone: "UTC" },
        now,
      ),
    ).toBe("January 4, 2027");
  });
});
