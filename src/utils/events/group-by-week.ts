import type { TimeleftEvent } from "@/types/event";

const DAY = 24 * 60 * 60 * 1000;

export type WeekSection = {
  kind: "week";
  /** `week-<start>`: stable across refreshes, unique next to event ids. */
  key: string;
  /** The first day of the week, at midnight on the device. */
  start: number;
  /** Weeks from the current one: 0 this week, 1 next week, -1 last week. */
  offset: number;
  /** Its events are over. This week can have two sections: upcoming, then past. */
  isPast: boolean;
};

export type EventRow = { kind: "event"; key: string; event: TimeleftEvent };

export type EventListItem = WeekSection | EventRow;

export type WeekOptions = {
  /** The moment "this week" is measured from. Defaults to now. */
  now?: number;
  /** The device's first day of the week, as expo-localization gives it: 1 is Sunday, 2 Monday. */
  firstWeekday?: number;
};

/** Midnight on the first day of the week containing `timestamp`, on the device's clock. */
export function startOfWeek(timestamp: number, firstWeekday = 2): number {
  const date = new Date(timestamp);
  const daysIntoWeek = (date.getDay() - (firstWeekday - 1) + 7) % 7;
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - daysIntoWeek);
  return date.getTime();
}

/**
 * The events from the closest to the farthest: upcoming ones from the soonest, then past ones
 * from the most recent. Never changes `events`.
 */
export function orderByDate(
  events: readonly TimeleftEvent[],
  now = Date.now(),
): TimeleftEvent[] {
  const upcoming = events
    .filter((event) => event.timestamp >= now)
    .sort((a, b) => a.timestamp - b.timestamp);
  const past = events
    .filter((event) => event.timestamp < now)
    .sort((a, b) => b.timestamp - a.timestamp);
  return [...upcoming, ...past];
}

/**
 * Flattens events into one list for a virtualized list, in `orderByDate`'s order, with a title
 * row per week. This week can have two sections: what is left of it, and what is over.
 * Never changes `events`.
 */
export function groupEventsByWeek(
  events: readonly TimeleftEvent[],
  { now = Date.now(), firstWeekday = 2 }: WeekOptions = {},
): EventListItem[] {
  const thisWeek = startOfWeek(now, firstWeekday);
  const items: EventListItem[] = [];
  let section = null as WeekSection | null;
  for (const event of orderByDate(events, now)) {
    const isPast = event.timestamp < now;
    const week = startOfWeek(event.timestamp, firstWeekday);
    if (section?.start !== week || section.isPast !== isPast) {
      section = {
        kind: "week",
        key: `${isPast ? "past" : "week"}-${week}`,
        start: week,
        // Rounded: a week across a daylight saving change is an hour shorter or longer.
        offset: Math.round((week - thisWeek) / (7 * DAY)),
        isPast,
      };
      items.push(section);
    }
    items.push({ kind: "event", key: event.id, event });
  }
  return items;
}
