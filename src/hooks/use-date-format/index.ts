import { useCalendars, useLocales } from "expo-localization";
import { useMemo } from "react";

import type { DateFormat } from "@/utils/events/format-event";

/**
 * The user's locale, time zone, 12/24-hour clock and first day of the week, updated when they change them in the OS
 * settings. Call it once per screen and pass the result down: the object is stable between
 * renders, so memoized children don't re-render.
 */
export function useDateFormat(): DateFormat {
  const [{ languageTag }] = useLocales();
  const [{ timeZone, uses24hourClock, firstWeekday }] = useCalendars();

  return useMemo(
    () => ({
      locale: languageTag,
      timeZone: timeZone ?? undefined,
      hour12: uses24hourClock === null ? undefined : !uses24hourClock,
      firstWeekday: firstWeekday ?? undefined,
    }),
    [languageTag, timeZone, uses24hourClock, firstWeekday],
  );
}
