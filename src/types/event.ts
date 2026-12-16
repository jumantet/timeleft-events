import { z } from 'zod';

/** The lifecycle statuses the API documents; anything else, or nothing, becomes `unknown`. */
export const EVENT_STATUSES = ['upcoming', 'past', 'cancelled'] as const;
export type EventStatus = (typeof EVENT_STATUSES)[number] | 'unknown';

const requiredText = z.string().trim().min(1);
const seatCount = z.number().int().nonnegative();

const placeSchema = z.object({ id: z.number().int(), name: requiredText });

/**
 * One event of `GET mobile-events.json`. Validates an item and normalizes it in one pass: its
 * input type is the API data (`ApiEvent`), its output the event the app uses (`TimeleftEvent`).
 */
export const eventSchema = z
  .object({
    id: requiredText,
    // "DRINK", " drink " and "drink" are one type. Unknown types (e.g. "brunch") are kept.
    type: requiredText.toLowerCase(),
    // ISO 8601 in UTC in the feed ("2027-09-26T18:00:00Z"); an offset is accepted too.
    date: z.iso.datetime({ offset: true }),
    zone: z.object({
      id: z.number().int(),
      // A zone without a name still belongs to its city: keep the event, without a zone label.
      name: z
        .string()
        .trim()
        .nullish()
        .transform((name) => name || null),
      city: placeSchema.extend({ country: placeSchema }),
    }),
    booked: seatCount,
    capacity: seatCount,
    // A missing, null or undocumented status keeps the event listed, as `unknown`.
    status: z.string().nullish().catch(null).transform(toEventStatus),
  })
  .transform((event) => ({ ...event, timestamp: Date.parse(event.date) }));

/** An event as the API sends it, once it passes validation. */
export type ApiEvent = z.input<typeof eventSchema>;

/** An event the app can rely on: every field checked, text normalized, `timestamp` added. */
export type TimeleftEvent = z.output<typeof eventSchema>;

function toEventStatus(value: string | null | undefined): EventStatus {
  const status = value?.trim().toLowerCase();
  return EVENT_STATUSES.find((known) => known === status) ?? 'unknown';
}
