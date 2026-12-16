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
import { router } from "expo-router";

import EventsScreen from ".";

// The whole screen renders real cards: the pagination tests render up to 120 of them, about
// 3 s alone and over 8 s with the full suite running in parallel. Jest's 5 s default fails them
// on a busy machine.
jest.setTimeout(20_000);

jest.mock("@/hooks/use-events-feed");
// No location in tests: the header shows the logo.
jest.mock("@/hooks/use-current-city", () => ({ useCurrentCity: () => null }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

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

  it("opens the event's own screen from its card", async () => {
    feed({ data: { events: [event({ id: "dinner-1" })] } });
    await render(<EventsScreen />);

    await userEvent.setup().press(cards()[0]);

    expect(router.push).toHaveBeenCalledWith({
      pathname: "/event/[id]",
      params: { id: "dinner-1" },
    });
  });

  describe("search", () => {
    const inCityOf = (id: string, type: string, city: string) =>
      event({
        id,
        type,
        zone: {
          id: 1,
          name: null,
          city: { id: 1, name: city, country: { id: 1, name: "Country" } },
        },
      });

    it("finds events by city, whatever the accents and typos", async () => {
      feed({
        data: {
          events: [
            inCityOf("zurich", "dinner", "Zürich"),
            inCityOf("paris", "dinner", "Paris"),
          ],
        },
      });
      await render(<EventsScreen />);
      const user = userEvent.setup();

      await user.press(screen.getByRole("button", { name: "Search events" }));
      await user.type(screen.getByLabelText("Search events"), "zurihc");

      expect(cards()).toHaveLength(1);
      expect(screen.getByText("Zürich")).toBeOnTheScreen();
    });

    it("finds a type by its French name", async () => {
      feed({
        data: {
          events: [
            inCityOf("dinner", "dinner", "Paris"),
            inCityOf("run", "run", "Paris"),
          ],
        },
      });
      await render(<EventsScreen />);
      const user = userEvent.setup();

      await user.press(screen.getByRole("button", { name: "Search events" }));
      await user.type(screen.getByLabelText("Search events"), "diner");

      expect(cards().map((card) => card.props.accessibilityLabel)).toEqual([
        expect.stringMatching(/^Dinner,/),
      ]);
    });

    it("says so when nothing matches, and clears the search", async () => {
      feed({ data: { events: [inCityOf("paris", "dinner", "Paris")] } });
      await render(<EventsScreen />);
      const user = userEvent.setup();

      await user.press(screen.getByRole("button", { name: "Search events" }));
      await user.type(screen.getByLabelText("Search events"), "tokyo");
      expect(
        screen.getByText("No events match your search."),
      ).toBeOnTheScreen();

      await user.press(
        screen.getByRole("button", { name: "Clear the filters" }),
      );
      expect(cards()).toHaveLength(1);
    });
  });

  describe("pagination", () => {
    /** 120 upcoming dinners, an hour apart, from January 1, 2027. */
    // These render 100 real cards: a few seconds on a laptop, past Jest's 5 s default on a
    // slower machine or a CI runner. The page logic itself is tested fast in `usePagination`.
    const HEAVY_RENDER_TIMEOUT = 20_000;

    const many = Array.from({ length: 120 }, (_, index) =>
      event({
        id: `dinner-${index}`,
        date: new Date(Date.UTC(2027, 0, 1) + index * 3_600_000).toISOString(),
      }),
    );

    it(
      "shows the 50 closest events, then 50 more at the end of the list",
      async () => {
        feed({ data: { events: many } });
        await render(<EventsScreen />);

        expect(cards()).toHaveLength(50);

        await fireEvent(screen.getByTestId("event-list"), "endReached");
        expect(cards()).toHaveLength(100);

        await fireEvent(screen.getByTestId("event-list"), "endReached");
        expect(cards()).toHaveLength(120);
        expect(screen.queryByLabelText("Loading more events")).toBeNull();
      },
      HEAVY_RENDER_TIMEOUT,
    );

    it(
      "starts over at 50 when a chip changes the events",
      async () => {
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
      },
      HEAVY_RENDER_TIMEOUT,
    );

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

  it("shows the events that are over with the Past chip, the latest first", async () => {
    // Wednesday, December 16, 2026, 12:00 (tests run in UTC).
    jest.spyOn(Date, "now").mockReturnValue(Date.UTC(2026, 11, 16, 12));
    feed({
      data: {
        events: [
          event({
            id: "december",
            date: "2026-12-09T19:00:00Z",
            status: "past",
          }),
          event({
            id: "november",
            date: "2026-11-20T19:00:00Z",
            status: "past",
          }),
          event({ id: "tonight", date: "2026-12-16T20:00:00Z" }),
        ],
      },
    });
    await render(<EventsScreen />);
    expect(cards()).toHaveLength(1);

    await userEvent.setup().press(screen.getByRole("radio", { name: "Past" }));

    expect(cards().map((card) => card.props.accessibilityLabel)).toEqual([
      expect.stringContaining("December 9"),
      expect.stringContaining("November 20"),
    ]);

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
