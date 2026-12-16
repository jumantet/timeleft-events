import { describe, expect, it } from "@jest/globals";

import { rawEvent } from "../../../test/fixtures/events";
import { parseEventsFeed } from "./parse-events-feed";

describe("parseEventsFeed", () => {
  it("keeps a valid event and adds its timestamp", () => {
    const { events, issues } = parseEventsFeed([rawEvent()]);

    expect(issues).toEqual([]);
    expect(events).toEqual([
      expect.objectContaining({
        id: "evt_1",
        type: "dinner",
        status: "upcoming",
        timestamp: Date.UTC(2027, 8, 26, 18),
      }),
    ]);
  });

  it("normalizes the case and spacing of the type", () => {
    const { events } = parseEventsFeed([
      rawEvent({ id: "a", type: "DRINK" }),
      rawEvent({ id: "b", type: " drink " }),
      rawEvent({ id: "c", type: "run " }),
    ]);

    expect(events.map((event) => event.type)).toEqual([
      "drink",
      "drink",
      "run",
    ]);
  });

  it("keeps types the API does not document", () => {
    const { events } = parseEventsFeed([rawEvent({ type: "brunch" })]);

    expect(events[0]?.type).toBe("brunch");
  });

  it.each([
    ["missing", undefined],
    ["null", null],
    ["undocumented", "postponed"],
    ["non-text", 42],
  ])("leaves out an event with a %s status, as unknown", (_label, status) => {
    const { events, issues } = parseEventsFeed([rawEvent({ status })]);

    expect(events).toEqual([]);
    expect(issues).toEqual([
      { kind: "not-listed", index: 0, id: "evt_1", status: "unknown" },
    ]);
  });

  it("leaves out an event whose status key is absent", () => {
    const { status: _status, ...withoutStatus } = rawEvent();

    const { events, issues } = parseEventsFeed([withoutStatus]);

    expect(events).toEqual([]);
    expect(issues).toMatchObject([{ kind: "not-listed", status: "unknown" }]);
  });

  it("leaves out a cancelled event: there is nothing to do with it", () => {
    const { events, issues } = parseEventsFeed([
      rawEvent({ status: "cancelled" }),
    ]);

    expect(events).toEqual([]);
    expect(issues).toEqual([
      { kind: "not-listed", index: 0, id: "evt_1", status: "cancelled" },
    ]);
  });

  it("keeps a past event, to look back on", () => {
    const { events, issues } = parseEventsFeed([rawEvent({ status: "past" })]);

    expect(events).toMatchObject([{ status: "past" }]);
    expect(issues).toEqual([]);
  });

  it("keeps an upcoming event even when its date has passed: the API decides", () => {
    const { events } = parseEventsFeed([
      rawEvent({ status: "upcoming", date: "2020-01-01T19:00:00Z" }),
    ]);

    expect(events).toHaveLength(1);
  });

  it("keeps an event whose zone has no name, without a zone label", () => {
    const zone = {
      id: 1,
      name: "",
      city: { id: 1, name: "Paris", country: { id: 1, name: "France" } },
    };

    const { events } = parseEventsFeed([rawEvent({ zone })]);

    expect(events[0]?.zone.name).toBeNull();
    expect(events[0]?.zone.city.name).toBe("Paris");
  });

  it.each([
    ["no type", { type: "" }, "type"],
    ["a null type", { type: null }, "type"],
    ["no date", { date: null }, "date"],
    ["an invalid date", { date: "next friday" }, "date"],
    ["no zone", { zone: null }, "zone"],
    ["no city", { zone: { id: 1, name: "Soho", city: null } }, "zone.city"],
    ["no booked count", { booked: null }, "booked"],
    ["a negative capacity", { capacity: -1 }, "capacity"],
  ])(
    "leaves out an event with %s and says which field",
    (_label, overrides, field) => {
      const { events, issues } = parseEventsFeed([
        rawEvent({ id: "evt_bad", ...overrides }),
      ]);

      expect(events).toEqual([]);
      expect(issues).toEqual([
        { kind: "invalid", index: 0, id: "evt_bad", fields: [field] },
      ]);
    },
  );

  it("keeps zero capacity and overbooking: availability is decided later", () => {
    const { events } = parseEventsFeed([
      rawEvent({ id: "empty", booked: 0, capacity: 0 }),
      rawEvent({ id: "over", booked: 16, capacity: 12 }),
    ]);

    expect(events.map((event) => event.id)).toEqual(["empty", "over"]);
  });

  it("keeps the first event of a duplicated id and reports the next ones", () => {
    const { events, issues } = parseEventsFeed([
      rawEvent({ id: "evt_219", type: "drink" }),
      rawEvent({ id: "evt_219", type: "dinner" }),
    ]);

    expect(events).toHaveLength(1);
    expect(events[0]?.type).toBe("drink");
    expect(issues).toEqual([{ kind: "duplicate", index: 1, id: "evt_219" }]);
  });

  it("does not count an invalid item as the first of its id", () => {
    const { events } = parseEventsFeed([
      rawEvent({ id: "evt_7", date: null }),
      rawEvent({ id: "evt_7" }),
    ]);

    expect(events).toHaveLength(1);
  });

  it("reports items that are not objects without failing the list", () => {
    const { events, issues } = parseEventsFeed([null, "evt_1", rawEvent()]);

    expect(events).toHaveLength(1);
    expect(issues.map((issue) => issue.index)).toEqual([0, 1]);
  });
});
