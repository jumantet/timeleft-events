export const EVENTS_FEED_URL =
  "https://cdn.timeleft.com/frontend-tech-test/mobile-events.json";

export class EventsFeedError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "EventsFeedError";
  }
}

/**
 * Fetches the raw events feed. It only checks the envelope (an HTTP success and a JSON array):
 * the items are untrusted until they are parsed into events.
 */
export async function fetchEventsFeed(
  signal?: AbortSignal,
): Promise<unknown[]> {
  const response = await fetch(EVENTS_FEED_URL, { signal });
  if (!response.ok) {
    throw new EventsFeedError(
      `The events feed answered ${response.status}`,
      response.status,
    );
  }

  const body: unknown = await response.json();
  if (!Array.isArray(body)) {
    throw new EventsFeedError("The events feed is not a list");
  }
  return body;
}
