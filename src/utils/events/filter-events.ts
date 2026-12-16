import type { EventCategory } from "@/theme";
import type { TimeleftEvent } from "@/types/event";

import { getEventCategory } from "./format-event";
import { startOfWeek } from "./group-by-week";

/** The design system's categories, in the order the chips show them. */
export const CATEGORIES: readonly EventCategory[] = [
  "dinner",
  "drinks",
  "run",
  "coffee",
];

/**
 * The events of any picked category (Dinner or Drinks); every event with none picked. A type
 * without a category ("brunch") only shows with none picked. Never changes `events`.
 */
export function filterByCategory(
  events: readonly TimeleftEvent[],
  categories: readonly EventCategory[],
): readonly TimeleftEvent[] {
  if (categories.length === 0) return events;
  const picked = new Set(categories);
  return events.filter((event) => {
    const category = getEventCategory(event.type);
    return category !== null && picked.has(category);
  });
}

/**
 * The categories to offer as chips: those the feed has, in the design system's order. Taken
 * from all the events, not the filtered ones, so a chip never disappears when another is picked.
 */
export function getCategoryOptions(
  events: readonly TimeleftEvent[],
): EventCategory[] {
  const present = new Set(events.map((event) => getEventCategory(event.type)));
  return CATEGORIES.filter((category) => present.has(category));
}

/** Adds `value` to the list, or takes it out if it is there: a chip being tapped. */
export function toggle<T>(values: readonly T[], value: T): T[] {
  return values.includes(value)
    ? values.filter((current) => current !== value)
    : [...values, value];
}

/**
 * A date chip: the rest of the day, the week or the month the user is in, or the events that
 * are over.
 */
export type DatePeriod = "today" | "week" | "month" | "past";

/** The date chips, in the order they show. */
export const PERIODS: readonly DatePeriod[] = [
  "today",
  "week",
  "month",
  "past",
];

export type PeriodOptions = {
  now?: number;
  /** The first day of the week, 1 for Sunday to 7 for Saturday, from `useDateFormat`. */
  firstWeekday?: number;
};

/**
 * Where a range starts and ends, in the device's time zone: midnight to midnight, this week
 * from its first day, the month from its 1st. The end is excluded.
 */
export function periodRange(
  period: Exclude<DatePeriod, "past">,
  { now = Date.now(), firstWeekday = 2 }: PeriodOptions = {},
): { start: number; end: number } {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  if (period === "today") {
    end.setDate(end.getDate() + 1);
  } else if (period === "week") {
    start.setTime(startOfWeek(now, firstWeekday));
    end.setTime(start.getTime());
    end.setDate(end.getDate() + 7);
  } else {
    start.setDate(1);
    end.setTime(start.getTime());
    end.setMonth(end.getMonth() + 1);
  }
  return { start: start.getTime(), end: end.getTime() };
}

/**
 * The events the date chips show. With "past", the events whose time has passed. Otherwise
 * only what the user can still join: events the API calls upcoming that haven't started (the
 * feed can still call an event upcoming after its time), within the range when one is picked.
 * Never changes `events`.
 */
export function filterByPeriod(
  events: readonly TimeleftEvent[],
  period: DatePeriod | null,
  options: PeriodOptions = {},
): readonly TimeleftEvent[] {
  const now = options.now ?? Date.now();
  if (period === "past") {
    return events.filter((event) => event.timestamp < now);
  }
  const upcoming = events.filter(
    (event) => event.status === "upcoming" && event.timestamp >= now,
  );
  if (period === null) return upcoming;
  const { start, end } = periodRange(period, { ...options, now });
  return upcoming.filter(
    (event) => event.timestamp >= start && event.timestamp < end,
  );
}
