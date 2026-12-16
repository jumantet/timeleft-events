import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { render, screen, userEvent } from "@testing-library/react-native";

import { event } from "../../../test/fixtures/events";
import { setDeviceLanguage } from "../../../test/localization";
import { useEventsFeed } from "@/hooks/use-events-feed";

import EventsScreen from ".";

jest.mock("@/hooks/use-events-feed");

const refetch = jest.fn();

/** What `useEventsFeed` returns in each test: only the fields the screen reads. */
function feed(state: {
  data?: { events: ReturnType<typeof event>[] };
  error?: Error | null;
}) {
  jest.mocked(useEventsFeed).mockReturnValue({
    data: state.data,
    error: state.error ?? null,
    refetch,
    isRefetching: false,
  } as unknown as ReturnType<typeof useEventsFeed>);
}

describe("EventsScreen", () => {
  beforeEach(() => {
    refetch.mockReset();
  });

  it("shows ten card skeletons while the events load", async () => {
    feed({});

    await render(<EventsScreen />);

    expect(screen.getByLabelText("Loading events")).toBeOnTheScreen();
    expect(
      screen.getAllByTestId("event-card-skeleton", {
        includeHiddenElements: true,
      }),
    ).toHaveLength(10);
  });

  it("offers to retry when the first load fails", async () => {
    feed({ error: new Error("Network request failed") });
    await render(<EventsScreen />);

    await userEvent
      .setup()
      .press(screen.getByRole("button", { name: "Try again" }));

    expect(
      screen.getByText(
        "We couldn't load the events. Check your connection and try again.",
      ),
    ).toBeOnTheScreen();
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it("shows the events once loaded", async () => {
    feed({ data: { events: [event({ id: "a" }), event({ id: "b" })] } });

    await render(<EventsScreen />);

    expect(screen.getAllByRole("button")).toHaveLength(2);
    expect(
      screen.queryByTestId("event-card-skeleton", {
        includeHiddenElements: true,
      }),
    ).toBeNull();
  });

  it("keeps the list when a refresh fails", async () => {
    feed({
      data: { events: [event()] },
      error: new Error("Network request failed"),
    });

    await render(<EventsScreen />);

    expect(screen.getAllByRole("button")).toHaveLength(1);
  });

  it("speaks the device's language", async () => {
    setDeviceLanguage("fr-FR");
    feed({ error: new Error("Network request failed") });

    await render(<EventsScreen />);

    expect(screen.getByRole("button", { name: "Réessayer" })).toBeOnTheScreen();
  });
});
