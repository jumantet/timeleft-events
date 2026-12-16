import { describe, expect, it } from "@jest/globals";

import { event } from "../../../test/fixtures/events";
import { buildSearchIndex, normalizeText, searchEvents } from "./search-events";

const inPlace = (
  id: string,
  type: string,
  zone: string | null,
  city: string,
  country: string,
) =>
  event({
    id,
    type,
    zone: {
      id: 1,
      name: zone,
      city: { id: 1, name: city, country: { id: 1, name: country } },
    },
  });

const brooklyn = inPlace("brooklyn", "dinner", "Brooklyn", "New York", "USA");
const zurich = inPlace("zurich", "drinks", "Altstadt", "Zürich", "Switzerland");
const marais = inPlace("marais", "run", "Le Marais", "Paris", "France");
const chamberi = inPlace("chamberi", "dinner", "Chamberí", "Madrid", "Spain");
const events = [brooklyn, zurich, marais, chamberi];

const ids = (query: string, index = buildSearchIndex(events)) =>
  searchEvents(events, query, index).map((item) => item.id);

describe("normalizeText", () => {
  it("drops case, accents and punctuation", () => {
    expect(normalizeText("  Zürich, CHAMBERÍ!  Saint-Germain ")).toBe(
      "zurich chamberi saint germain",
    );
  });
});

describe("searchEvents", () => {
  it("keeps every event with nothing searched", () => {
    expect(searchEvents(events, "   ")).toBe(events);
  });

  it("finds events by type, zone, city or country", () => {
    expect(ids("dinner")).toEqual(["brooklyn", "chamberi"]);
    expect(ids("altstadt")).toEqual(["zurich"]);
    expect(ids("paris")).toEqual(["marais"]);
    expect(ids("spain")).toEqual(["chamberi"]);
  });

  it("ignores case and accents", () => {
    expect(ids("ZURICH")).toEqual(["zurich"]);
    expect(ids("chamberi")).toEqual(["chamberi"]);
    expect(ids("Chamberí")).toEqual(["chamberi"]);
  });

  it("finds a word still being typed", () => {
    expect(ids("brook")).toEqual(["brooklyn"]);
  });

  it("forgives a few typos in longer words", () => {
    expect(ids("brookln")).toEqual(["brooklyn"]);
    expect(ids("madird")).toEqual(["chamberi"]);
    expect(ids("dinr")).toEqual(["brooklyn", "chamberi"]);
  });

  it("asks short words to be spelled right", () => {
    expect(ids("rux")).toEqual([]);
  });

  it("needs every word to match", () => {
    expect(ids("dinner madrid")).toEqual(["chamberi"]);
    expect(ids("dinner paris")).toEqual([]);
  });

  it("finds a type by its name in another language", () => {
    const index = buildSearchIndex(events, (type) =>
      type === "dinner" ? ["Dîner"] : [],
    );

    expect(ids("diner", index)).toEqual(["brooklyn", "chamberi"]);
  });
});
