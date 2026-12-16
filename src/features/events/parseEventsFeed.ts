import { z } from 'zod';

/** The lifecycle statuses the API documents; anything else, or nothing, becomes `unknown`. */
export const EVENT_STATUSES = ['upcoming', 'past', 'cancelled'] as const;
export type EventStatus = (typeof EVENT_STATUSES)[number] | 'unknown';

const requiredText = z.string().trim().min(1);
const seatCount = z.number().int().nonnegative();

const place = z.object({ id: z.number().int(), name: requiredText });

const eventSchema = z
  .object({
    id: requiredText,
    // "DRINK", " drink " and "drink" are one type. Unknown types (e.g. "brunch") are kept.
    type: requiredText.toLowerCase(),
    date: z.iso.datetime({ offset: true }),
    zone: z.object({
      id: z.number().int(),
      // A zone without a name still belongs to its city: keep the event, without a zone label.
      name: z
        .string()
        .trim()
        .nullish()
        .transform((name) => name || null),
      city: place.extend({ country: place }),
    }),
    booked: seatCount,
    capacity: seatCount,
    status: z.unknown().optional().transform(toEventStatus),
  })
  .transform((event) => ({ ...event, timestamp: Date.parse(event.date) }));

/** An event the app can rely on: every field checked, text normalized. */
export type TimeleftEvent = z.output<typeof eventSchema>;

/** Why an item of the feed was left out. */
export type FeedIssue =
  | { kind: 'invalid'; index: number; id: string | null; fields: string[] }
  | { kind: 'duplicate'; index: number; id: string };

export type EventsFeed = {
  events: TimeleftEvent[];
  issues: FeedIssue[];
};

/**
 * Turns the raw feed into events. One bad item never fails the whole list: it is left out and
 * reported in `issues`. Ids identify an event in shared links, so only the first event with a
 * given id is kept.
 */
export function parseEventsFeed(items: readonly unknown[]): EventsFeed {
  const events: TimeleftEvent[] = [];
  const issues: FeedIssue[] = [];
  const seenIds = new Set<string>();

  items.forEach((item, index) => {
    const result = eventSchema.safeParse(item);
    if (!result.success) {
      issues.push({
        kind: 'invalid',
        index,
        id: readId(item),
        fields: [...new Set(result.error.issues.map((issue) => issue.path.join('.')))],
      });
      return;
    }

    const event = result.data;
    if (seenIds.has(event.id)) {
      issues.push({ kind: 'duplicate', index, id: event.id });
      return;
    }
    seenIds.add(event.id);
    events.push(event);
  });

  return { events, issues };
}

/** A missing status, or one the API doesn't document, is `unknown`: the event stays listed. */
function toEventStatus(value: unknown): EventStatus {
  if (typeof value !== 'string') return 'unknown';
  const status = value.trim().toLowerCase();
  return EVENT_STATUSES.find((known) => known === status) ?? 'unknown';
}

function readId(item: unknown): string | null {
  if (typeof item !== 'object' || item === null || !('id' in item)) return null;
  return typeof item.id === 'string' ? item.id : null;
}
