import type { TimeleftEvent } from "@/types/event";

/** At this share of seats booked, an event with seats left reads as almost full. */
const ALMOST_FULL_RATIO = 0.8;

export type Availability = {
  spotsLeft: number;
  /** Booked over capacity, between 0 and 1: overbooking reads as full, not more. */
  fillRatio: number;
  isFull: boolean;
  isAlmostFull: boolean;
};

/**
 * How many seats are left. Separate from the lifecycle status: a past event can have had seats
 * left. The feed has events with no capacity and overbooked ones: both are full, never negative.
 */
export function getAvailability({
  booked,
  capacity,
}: Pick<TimeleftEvent, "booked" | "capacity">): Availability {
  const spotsLeft = Math.max(0, capacity - booked);
  const isFull = spotsLeft === 0;
  const fillRatio = capacity > 0 ? Math.min(1, booked / capacity) : 1;
  return {
    spotsLeft,
    fillRatio,
    isFull,
    isAlmostFull: !isFull && fillRatio >= ALMOST_FULL_RATIO,
  };
}
