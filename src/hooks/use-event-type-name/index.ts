import { useCallback } from "react";

import { LANGUAGES, useTranslate } from "@/lib/i18n";
import type { EventCategory } from "@/theme";
import { formatTypeName, getEventCategory } from "@/utils/events/format-event";

import { eventTypeTranslations } from "./i18n";

/**
 * Names an event type in the device's language: "Dîner" for "dinner". A type the app doesn't
 * know keeps the feed's name, capitalized ("brunch" → "Brunch").
 */
export function useEventTypeName(): (type: string) => string {
  const t = useTranslate(eventTypeTranslations);
  return useCallback(
    (type: string) => {
      const category = getEventCategory(type);
      return category ? t(category) : formatTypeName(type);
    },
    [t],
  );
}

/** A category's name in the device's language, for the filter chips. */
export function useCategoryName(): (category: EventCategory) => string {
  const t = useTranslate(eventTypeTranslations);
  return useCallback((category: EventCategory) => t(category), [t]);
}

/** A type's names in every language the app speaks, so searching "diner" finds dinners. */
export function typeNamesInEveryLanguage(type: string): string[] {
  const category = getEventCategory(type);
  return category
    ? LANGUAGES.map((language) => eventTypeTranslations[language][category])
    : [];
}
