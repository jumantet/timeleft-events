/** A raw feed item shaped like the API's, valid unless a test overrides a field. */
export function rawEvent(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: 'evt_1',
    type: 'dinner',
    date: '2027-09-26T18:00:00Z',
    zone: {
      id: 1,
      name: '11th',
      city: { id: 1, name: 'Paris', country: { id: 1, name: 'France' } },
    },
    booked: 40,
    capacity: 50,
    status: 'upcoming',
    ...overrides,
  };
}
