import { eventSchema, type TimeleftEvent } from "@/types/event";

/** A raw feed item shaped like the API's, valid unless a test overrides a field. */
export function rawEvent(
  overrides: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    id: "evt_1",
    type: "dinner",
    date: "2027-09-26T18:00:00Z",
    zone: {
      id: 1,
      name: "11th",
      city: { id: 1, name: "Paris", country: { id: 1, name: "France" } },
    },
    booked: 40,
    capacity: 50,
    status: "upcoming",
    ...overrides,
  };
}

/** A parsed event, through the real schema: tests get exactly what the app gets. */
export function event(overrides: Record<string, unknown> = {}): TimeleftEvent {
  return eventSchema.parse(rawEvent(overrides));
}

/** A zone in another city, for `event({ zone: inCity(...) })`. */
export function inCity(
  id: number,
  name: string,
  zoneName: string | null = "Centre",
) {
  return {
    id: id * 100,
    name: zoneName,
    city: { id, name, country: { id, name: `${name} country` } },
  };
}
