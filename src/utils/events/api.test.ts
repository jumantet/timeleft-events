import { afterEach, describe, expect, it, jest } from "@jest/globals";

import { EVENTS_FEED_URL, EventsFeedError, fetchEventsFeed } from "./api";

function mockFetch(response: Response) {
  return jest.spyOn(globalThis, "fetch").mockResolvedValue(response);
}

describe("fetchEventsFeed", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("returns the items of the feed", async () => {
    const fetchSpy = mockFetch(Response.json([{ id: "evt_1" }]));

    await expect(fetchEventsFeed()).resolves.toEqual([{ id: "evt_1" }]);
    expect(fetchSpy).toHaveBeenCalledWith(EVENTS_FEED_URL, expect.anything());
  });

  it("fails with the status when the server answers an error", async () => {
    mockFetch(new Response("Not found", { status: 404 }));

    await expect(fetchEventsFeed()).rejects.toEqual(
      new EventsFeedError("The events feed answered 404", 404),
    );
  });

  it("fails when the feed is not a list", async () => {
    mockFetch(Response.json({ events: [] }));

    await expect(fetchEventsFeed()).rejects.toThrow(
      "The events feed is not a list",
    );
  });
});
