import {
  eventSchema,
  type EventStatus,
  type TimeleftEvent,
} from "@/types/event";

/** Why an item of the feed was left out. */
export type FeedIssue =
  | { kind: "invalid"; index: number; id: string | null; fields: string[] }
  | { kind: "duplicate"; index: number; id: string }
  | { kind: "not-upcoming"; index: number; id: string; status: EventStatus };

export type EventsFeed = {
  events: TimeleftEvent[];
  issues: FeedIssue[];
};

/**
 * Turns the raw feed into the events the app lists. One bad item never fails the whole list: it
 * is left out and reported in `issues`. Ids identify an event in shared links, so only the first
 * event with a given id is kept.
 *
 * Only events the API says are upcoming are kept: past, cancelled and unknown statuses are left
 * out (reported as `not-upcoming`), since none can be booked. The API's status decides, not the
 * device clock: an event the API still calls upcoming stays, even if its date has passed.
 */
export function parseEventsFeed(items: readonly unknown[]): EventsFeed {
  const events: TimeleftEvent[] = [];
  const issues: FeedIssue[] = [];
  const seenIds = new Set<string>();

  items.forEach((item, index) => {
    const result = eventSchema.safeParse(item);
    if (!result.success) {
      issues.push({
        kind: "invalid",
        index,
        id: readId(item),
        fields: [
          ...new Set(result.error.issues.map((issue) => issue.path.join("."))),
        ],
      });
      return;
    }

    const event = result.data;
    if (seenIds.has(event.id)) {
      issues.push({ kind: "duplicate", index, id: event.id });
      return;
    }
    seenIds.add(event.id);
    if (event.status !== "upcoming") {
      issues.push({
        kind: "not-upcoming",
        index,
        id: event.id,
        status: event.status,
      });
      return;
    }
    events.push(event);
  });

  return { events, issues };
}

function readId(item: unknown): string | null {
  if (typeof item !== "object" || item === null || !("id" in item)) return null;
  return typeof item.id === "string" ? item.id : null;
}
