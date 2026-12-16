import { describe, expect, it, jest } from "@jest/globals";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react-native";
import type { ReactNode } from "react";

import { fetchEventsFeed } from "@/utils/events/api";

import { useEventsFeed } from ".";

jest.mock("@/utils/events/api", () => ({ fetchEventsFeed: jest.fn() }));

function wrapper() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
  };
}

const raw = {
  id: "evt_1",
  type: "dinner",
  date: "2027-09-26T18:00:00Z",
  zone: {
    id: 1,
    name: "Soho",
    city: { id: 1, name: "London", country: { id: 1, name: "United Kingdom" } },
  },
  booked: 2,
  capacity: 6,
  status: "upcoming",
};

describe("useEventsFeed", () => {
  it("gives the feed parsed: clean events, and what was left out", async () => {
    jest
      .mocked(fetchEventsFeed)
      .mockResolvedValue([raw, { ...raw, id: "evt_2", status: "cancelled" }]);

    const { result } = await renderHook(() => useEventsFeed(), {
      wrapper: wrapper(),
    });

    await waitFor(() => expect(result.current.data).toBeDefined());
    expect(result.current.data?.events.map((event) => event.id)).toEqual([
      "evt_1",
    ]);
    expect(result.current.data?.issues).toMatchObject([
      { kind: "not-listed", id: "evt_2" },
    ]);
  });

  it("reports a failed fetch", async () => {
    jest.mocked(fetchEventsFeed).mockRejectedValue(new Error("offline"));

    const { result } = await renderHook(() => useEventsFeed(), {
      wrapper: wrapper(),
    });

    await waitFor(() => expect(result.current.error).toBeTruthy());
    expect(result.current.data).toBeUndefined();
  });
});
