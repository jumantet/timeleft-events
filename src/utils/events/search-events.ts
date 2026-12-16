import type { TimeleftEvent } from "@/types/event";

/**
 * Lowercase, without accents or punctuation, spaces collapsed: "Zürich", "zurich" and
 * " ZURICH!" are all "zurich"; "Saint-Germain" is "saint germain".
 */
export function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}]+/gu, " ")
    .trim();
}

/**
 * How many letters a word can get wrong and still match: none up to 3 letters (too many short
 * words look alike), one up to 6, two beyond.
 */
function typosAllowed(length: number): number {
  if (length <= 3) return 0;
  if (length <= 6) return 1;
  return 2;
}

/**
 * The edit distance between `a` and the closest start of `b`: letters to add, remove, change
 * or swap. Compared with the start of `b`, so a word still being typed matches ("brook" →
 * "brooklyn"). Stops early once over `limit`.
 */
function prefixDistance(a: string, b: string, limit: number): number {
  let before: number[] = [];
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let value = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + cost,
      );
      // Two letters swapped ("lodnon") count as one mistake.
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        value = Math.min(value, before[j - 2] + 1);
      }
      current.push(value);
      rowMin = Math.min(rowMin, value);
    }
    if (rowMin > limit) return limit + 1;
    before = previous;
    previous = current;
  }
  // The best end within `b`: the rest of `b` is free.
  return Math.min(...previous);
}

/** A searched word matches a word of the event when it starts it, give or take a few typos. */
function wordMatches(query: string, word: string): boolean {
  if (word.startsWith(query)) return true;
  const limit = typosAllowed(query.length);
  return limit > 0 && prefixDistance(query, word, limit) <= limit;
}

/** What an event is found by, normalized once: its type, zone, city and country. */
export type SearchIndex = ReadonlyMap<TimeleftEvent, readonly string[]>;

/**
 * Builds the words each event is found by. `typeNames` adds names for a type, in every
 * language the app speaks ("dinner" → "Dîner"), so "diner" finds dinners.
 */
export function buildSearchIndex(
  events: readonly TimeleftEvent[],
  typeNames: (type: string) => readonly string[] = () => [],
): SearchIndex {
  return new Map(
    events.map((event) => {
      const text = [
        event.type,
        ...typeNames(event.type),
        event.zone.name ?? "",
        event.zone.city.name,
        event.zone.city.country.name,
      ].join(" ");
      return [event, [...new Set(normalizeText(text).split(" "))]];
    }),
  );
}

/**
 * The events every searched word finds in their type, zone, city or country, whatever the
 * case, accents or a few typos: "brookln dinr" finds dinners in Brooklyn. Every event with
 * nothing searched. Keeps the events' order; never changes `events`.
 */
export function searchEvents(
  events: readonly TimeleftEvent[],
  query: string,
  index: SearchIndex = buildSearchIndex(events),
): readonly TimeleftEvent[] {
  const words = normalizeText(query).split(" ").filter(Boolean);
  if (words.length === 0) return events;
  return events.filter((event) => {
    const eventWords = index.get(event) ?? [];
    return words.every((word) =>
      eventWords.some((eventWord) => wordMatches(word, eventWord)),
    );
  });
}
