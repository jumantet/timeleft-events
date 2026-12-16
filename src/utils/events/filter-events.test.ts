import { describe, expect, it } from "@jest/globals";

import { event } from "../../../test/fixtures/events";
import {
  filterByCategory,
  filterByPeriod,
  getCategoryOptions,
  toggle,
  type DatePeriod,
} from "./filter-events";

const dinner = event({ id: "dinner", type: "dinner" });
const drinks = event({ id: "drinks", type: "drinks" });
const drink = event({ id: "drink", type: "drink" });
const run = event({ id: "run", type: "run" });
const brunch = event({ id: "brunch", type: "brunch" });
const events = [dinner, drinks, drink, run, brunch];

const ids = (list: readonly { id: string }[]) => list.map((item) => item.id);

describe("filterByCategory", () => {
  it("keeps every event with no category picked", () => {
    expect(filterByCategory(events, [])).toBe(events);
  });

  it("keeps the events of any picked category", () => {
    expect(ids(filterByCategory(events, ["dinner", "run"]))).toEqual([
      "dinner",
      "run",
    ]);
  });

  it('treats the feed\'s "drink" and "drinks" as the Drinks category', () => {
    expect(ids(filterByCategory(events, ["drinks"]))).toEqual([
      "drinks",
      "drink",
    ]);
  });

  it("leaves out a type without a category once a chip is picked", () => {
    expect(ids(filterByCategory(events, ["dinner"]))).not.toContain("brunch");
  });

  it("can match nothing", () => {
    expect(filterByCategory(events, ["coffee"])).toEqual([]);
  });

  it("does not change the events it was given", () => {
    const given = [...events];

    filterByCategory(given, ["run"]);

    expect(given).toEqual(events);
  });
});

describe("getCategoryOptions", () => {
  it("offers the categories the feed has, in the design system's order", () => {
    expect(getCategoryOptions([run, brunch, drink, dinner])).toEqual([
      "dinner",
      "drinks",
      "run",
    ]);
  });

  it("offers nothing without events", () => {
    expect(getCategoryOptions([])).toEqual([]);
  });
});

describe("toggle", () => {
  it("adds a value that is not there, and removes one that is", () => {
    expect(toggle(["dinner"], "run")).toEqual(["dinner", "run"]);
    expect(toggle(["dinner", "run"], "dinner")).toEqual(["run"]);
  });
});

describe("filterByPeriod", () => {
  // Wednesday, December 16, 2026, 12:00 (tests run in UTC); weeks start on Monday.
  const now = Date.UTC(2026, 11, 16, 12);
  const options = { now, firstWeekday: 2 };
  const feed = [
    event({ id: "last-week", date: "2026-12-09T19:00:00Z", status: "past" }),
    // Still "upcoming" in the feed, but over by noon.
    event({ id: "this-morning", date: "2026-12-16T08:00:00Z" }),
    event({ id: "tonight", date: "2026-12-16T20:00:00Z" }),
    event({ id: "sunday", date: "2026-12-20T19:00:00Z" }),
    event({ id: "next-monday", date: "2026-12-21T19:00:00Z" }),
    event({ id: "new-year", date: "2027-01-01T19:00:00Z" }),
  ];
  const ids = (period: DatePeriod | null) =>
    filterByPeriod(feed, period, options).map((item) => item.id);

  it("keeps what can still be joined with no range picked", () => {
    expect(ids(null)).toEqual(["tonight", "sunday", "next-monday", "new-year"]);
  });

  it("keeps today's events still ahead", () => {
    expect(ids("today")).toEqual(["tonight"]);
  });

  it("keeps this week's events, up to its last day", () => {
    expect(ids("week")).toEqual(["tonight", "sunday"]);
  });

  it("keeps this month's events", () => {
    expect(ids("month")).toEqual(["tonight", "sunday", "next-monday"]);
  });

  it("starts the week on the user's first day", () => {
    // Weeks from Sunday: Sunday the 20th starts the next one.
    expect(
      filterByPeriod(feed, "week", { now, firstWeekday: 1 }).map(
        (item) => item.id,
      ),
    ).toEqual(["tonight"]);
  });

  it("keeps the events that are over with the past chip, whatever the feed calls them", () => {
    expect(ids("past")).toEqual(["last-week", "this-morning"]);
  });
});
