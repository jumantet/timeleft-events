import { describe, expect, it } from "@jest/globals";

import { event } from "../../../test/fixtures/events";
import { groupEventsByWeek, orderByDate, startOfWeek } from "./group-by-week";

// Wednesday, December 16, 2026, noon (tests run in UTC).
const now = Date.UTC(2026, 11, 16, 12);
const MONDAY = 2;
const SUNDAY = 1;

const at = (id: string, date: string) => event({ id, date });

describe("startOfWeek", () => {
  it("goes back to Monday at midnight when weeks start on Monday", () => {
    expect(startOfWeek(now, MONDAY)).toBe(Date.UTC(2026, 11, 14));
  });

  it("goes back to Sunday when weeks start on Sunday", () => {
    expect(startOfWeek(now, SUNDAY)).toBe(Date.UTC(2026, 11, 13));
  });

  it("keeps a Monday in its own week", () => {
    expect(startOfWeek(Date.UTC(2026, 11, 14, 8), MONDAY)).toBe(
      Date.UTC(2026, 11, 14),
    );
  });
});

describe("groupEventsByWeek", () => {
  const nextWeek = at("next-week", "2026-12-22T19:00:00Z");
  const thisWeekLater = at("this-week-later", "2026-12-18T19:00:00Z");
  const thisWeekSoon = at("this-week-soon", "2026-12-16T19:00:00Z");
  const thisWeekOver = at("this-week-over", "2026-12-15T19:00:00Z");
  const lastWeek = at("last-week", "2026-12-09T19:00:00Z");
  const lastMonth = at("last-month", "2026-11-20T19:00:00Z");

  const grouped = groupEventsByWeek(
    [lastMonth, nextWeek, thisWeekOver, lastWeek, thisWeekLater, thisWeekSoon],
    { now, firstWeekday: MONDAY },
  );

  it("lists upcoming events from the closest, then past ones from the most recent", () => {
    expect(grouped.map((item) => item.key)).toEqual([
      `week-${Date.UTC(2026, 11, 14)}`,
      "this-week-soon",
      "this-week-later",
      `week-${Date.UTC(2026, 11, 21)}`,
      "next-week",
      `past-${Date.UTC(2026, 11, 14)}`,
      "this-week-over",
      `past-${Date.UTC(2026, 11, 7)}`,
      "last-week",
      `past-${Date.UTC(2026, 10, 16)}`,
      "last-month",
    ]);
  });

  it("gives each week its distance from this week, and whether it is over", () => {
    const weeks = grouped.filter((item) => item.kind === "week");

    expect(weeks.map(({ offset, isPast }) => ({ offset, isPast }))).toEqual([
      { offset: 0, isPast: false },
      { offset: 1, isPast: false },
      { offset: 0, isPast: true },
      { offset: -1, isPast: true },
      { offset: -4, isPast: true },
    ]);
  });

  it("puts a Sunday event in the next week when weeks start on Sunday", () => {
    const sunday = at("sunday", "2026-12-20T10:00:00Z");

    const items = groupEventsByWeek([sunday], { now, firstWeekday: SUNDAY });

    expect(items[0]).toMatchObject({ kind: "week", offset: 1, isPast: false });
  });

  it("does not reorder the events it was given", () => {
    const events = [nextWeek, thisWeekSoon];

    groupEventsByWeek(events, { now });

    expect(events).toEqual([nextWeek, thisWeekSoon]);
  });

  it("is empty without events", () => {
    expect(groupEventsByWeek([], { now })).toEqual([]);
  });
});

describe("orderByDate", () => {
  const soon = at("soon", "2026-12-17T19:00:00Z");
  const later = at("later", "2027-01-08T19:00:00Z");
  const yesterday = at("yesterday", "2026-12-15T19:00:00Z");
  const lastMonth = at("last-month", "2026-11-20T19:00:00Z");

  it("puts upcoming events from the soonest, then past ones from the most recent", () => {
    const ordered = orderByDate([lastMonth, later, yesterday, soon], now);

    expect(ordered.map((item) => item.id)).toEqual([
      "soon",
      "later",
      "yesterday",
      "last-month",
    ]);
  });

  it("does not change the events it was given", () => {
    const given = [later, soon];

    orderByDate(given, now);

    expect(given.map((item) => item.id)).toEqual(["later", "soon"]);
  });
});
