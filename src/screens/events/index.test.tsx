import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import {
  fireEvent,
  render,
  screen,
  userEvent,
} from "@testing-library/react-native";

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

/** The event cards on screen: their label starts with the type. */
const cards = () => screen.queryAllByRole("button", { name: /^(Dinner|Run),/ });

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

    expect(cards()).toHaveLength(2);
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

    expect(cards()).toHaveLength(1);
  });

  it("speaks the device's language", async () => {
    setDeviceLanguage("fr-FR");
    feed({ error: new Error("Network request failed") });

    await render(<EventsScreen />);

    expect(screen.getByRole("button", { name: "Réessayer" })).toBeOnTheScreen();
  });

  describe("pagination", () => {
    /** 120 upcoming dinners, an hour apart, from January 1, 2027. */
    const many = Array.from({ length: 120 }, (_, index) =>
      event({
        id: `dinner-${index}`,
        date: new Date(Date.UTC(2027, 0, 1) + index * 3_600_000).toISOString(),
      }),
    );

    it("shows the 50 closest events, then 50 more at the end of the list", async () => {
      feed({ data: { events: many } });
      await render(<EventsScreen />);

      expect(cards()).toHaveLength(50);

      await fireEvent(screen.getByTestId("event-list"), "endReached");
      expect(cards()).toHaveLength(100);

      await fireEvent(screen.getByTestId("event-list"), "endReached");
      expect(cards()).toHaveLength(120);
      expect(screen.queryByLabelText("Loading more events")).toBeNull();
    });

    it("starts over at 50 when a chip changes the events", async () => {
      feed({
        data: { events: [...many, event({ id: "run", type: "run" })] },
      });
      await render(<EventsScreen />);
      await fireEvent(screen.getByTestId("event-list"), "endReached");
      expect(cards()).toHaveLength(100);

      await userEvent
        .setup()
        .press(screen.getByRole("checkbox", { name: "Dinner" }));

      expect(cards()).toHaveLength(50);
    });

    it("keeps the chips out of the scrolling list, always in view", async () => {
      feed({ data: { events: many } });
      await render(<EventsScreen />);

      const list = screen.getByTestId("event-list");
      expect(list).not.toContainElement(
        screen.getByRole("checkbox", { name: "Dinner" }),
      );
    });
  });

  it("narrows the list to today with the date chip, and back to every date", async () => {
    // Wednesday, December 16, 2026, 12:00 (tests run in UTC).
    jest.spyOn(Date, "now").mockReturnValue(Date.UTC(2026, 11, 16, 12));
    feed({
      data: {
        events: [
          // Over by noon: left out, even though the feed says "upcoming".
          event({ id: "this-morning", date: "2026-12-16T08:00:00Z" }),
          event({ id: "tonight", date: "2026-12-16T20:00:00Z" }),
          event({ id: "saturday", date: "2026-12-19T19:00:00Z" }),
        ],
      },
    });
    await render(<EventsScreen />);
    const user = userEvent.setup();

    await user.press(screen.getByRole("radio", { name: "Today" }));
    expect(cards()).toHaveLength(1);

    await user.press(screen.getByRole("radio", { name: "Today" }));
    expect(cards()).toHaveLength(2);

    jest.mocked(Date.now).mockRestore();
  });

  describe("category filters", () => {
    const dinner = event({ id: "dinner", type: "dinner" });
    const run = event({ id: "run", type: "run" });
    const otherDinner = event({ id: "other-dinner", type: "dinner" });

    beforeEach(() => {
      feed({ data: { events: [dinner, run, otherDinner] } });
    });

    it("narrows the list with a picked chip, and shows every event again once it is off", async () => {
      const user = userEvent.setup();
      await render(<EventsScreen />);
      expect(cards()).toHaveLength(3);

      await user.press(screen.getByRole("checkbox", { name: "Dinner" }));
      expect(cards()).toHaveLength(2);

      await user.press(screen.getByRole("checkbox", { name: "Dinner" }));
      expect(cards()).toHaveLength(3);
    });

    it("widens with each chip: Dinner or Run", async () => {
      const user = userEvent.setup();
      await render(<EventsScreen />);

      await user.press(screen.getByRole("checkbox", { name: "Run" }));
      expect(cards()).toHaveLength(1);

      await user.press(screen.getByRole("checkbox", { name: "Dinner" }));
      expect(cards()).toHaveLength(3);
    });

    it("offers a chip only for the categories the feed has", async () => {
      await render(<EventsScreen />);

      expect(
        screen
          .getAllByRole("checkbox")
          .map((chip) => chip.props.accessibilityLabel),
      ).toEqual(["Dinner", "Run"]);
    });

    it("says when a refresh leaves nothing in the picked category, and offers to clear", async () => {
      const user = userEvent.setup();
      const { rerender } = await render(<EventsScreen />);
      await user.press(screen.getByRole("checkbox", { name: "Run" }));

      feed({ data: { events: [dinner, otherDinner] } });
      await rerender(<EventsScreen />);

      expect(
        await screen.findByText("No events match these filters."),
      ).toBeOnTheScreen();
      await user.press(
        screen.getAllByRole("button", { name: "Clear the filters" }).at(-1)!,
      );
      expect(cards()).toHaveLength(2);
    });
  });
});
