import type { EventCategory } from "@/theme";
import type { TimeleftEvent } from "@/types/event";

/** The feed's types mapped to the design system's categories. Other types have no category. */
const CATEGORY_BY_TYPE: Record<string, EventCategory> = {
  dinner: "dinner",
  drink: "drinks",
  drinks: "drinks",
  run: "run",
  coffee: "coffee",
};

export function getEventCategory(type: string): EventCategory | null {
  return CATEGORY_BY_TYPE[type] ?? null;
}

/** A type the design system has no category for, as written in the feed but capitalized: "Brunch". */
export function formatTypeName(type: string): string {
  return type.charAt(0).toUpperCase() + type.slice(1);
}

/** "Le Marais, Paris", or the city alone when the zone has no name. */
export function formatEventLocation(zone: TimeleftEvent["zone"]): string {
  return zone.name ? `${zone.name}, ${zone.city.name}` : zone.city.name;
}

/** How the user reads dates: their locale, time zone and clock, from the device's settings. */
export type DateFormat = {
  /** BCP 47 tag ("fr-FR"). Defaults to the runtime's locale. */
  locale?: string;
  /** IANA time zone. Defaults to the device's: the feed gives UTC times and no city time zone. */
  timeZone?: string;
  /** The device's 12/24-hour setting, which can differ from the locale's. Defaults to the locale's. */
  hour12?: boolean;
  /** The device's first day of the week: 1 is Sunday, 2 Monday. */
  firstWeekday?: number;
};

/**
 * "Wednesday, July 29" or "Mercredi 29 juillet", with the year when it isn't the current one.
 * `now` is the moment "this year" is measured from.
 */
export function formatEventDate(
  timestamp: number,
  format: DateFormat = {},
  now = Date.now(),
): string {
  const isThisYear =
    getFormatter("year", format).format(timestamp) ===
    getFormatter("year", format).format(now);
  const date = getFormatter(
    isThisYear ? "dayMonth" : "dayMonthYear",
    format,
  ).format(timestamp);
  // A title: some locales write the weekday in lowercase ("mercredi").
  return date.charAt(0).toLocaleUpperCase(format.locale) + date.slice(1);
}

/** "December 21" or "21 décembre", with the year when it isn't the current one. */
export function formatShortDate(
  timestamp: number,
  format: DateFormat = {},
  now = Date.now(),
): string {
  const isThisYear =
    getFormatter("year", format).format(timestamp) ===
    getFormatter("year", format).format(now);
  return getFormatter(isThisYear ? "monthDay" : "monthDayYear", format).format(
    timestamp,
  );
}

/**
 * "7:00 PM" or "19:00", in the device's time zone: the hour where the user is, so no zone is
 * written. A traveller sees their own local time, not the event city's (the feed has no zone).
 */
export function formatEventTime(
  timestamp: number,
  format: DateFormat = {},
): string {
  return getFormatter("time", format).format(timestamp);
}

// Formatters are cached: a list formats hundreds of dates, and creating an Intl.DateTimeFormat
// is the costly part.
const FORMAT_OPTIONS = {
  year: { year: "numeric" },
  dayMonth: { weekday: "long", month: "long", day: "numeric" },
  dayMonthYear: {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  },
  monthDay: { month: "long", day: "numeric" },
  monthDayYear: { month: "long", day: "numeric", year: "numeric" },
  time: { hour: "numeric", minute: "2-digit" },
} satisfies Record<string, Intl.DateTimeFormatOptions>;

const formatters = new Map<string, Intl.DateTimeFormat>();

function getFormatter(
  kind: keyof typeof FORMAT_OPTIONS,
  { locale, timeZone, hour12 }: DateFormat,
) {
  const key = [kind, locale, timeZone, hour12].join("|");
  let formatter = formatters.get(key);
  if (!formatter) {
    const options: Intl.DateTimeFormatOptions = {
      ...FORMAT_OPTIONS[kind],
      timeZone,
    };
    if (kind === "time" && hour12 !== undefined) options.hour12 = hour12;
    formatter = new Intl.DateTimeFormat(locale, options);
    formatters.set(key, formatter);
  }
  return formatter;
}
