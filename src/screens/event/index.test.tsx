import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { render, screen, userEvent } from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Alert } from "react-native";

import { event } from "../../../test/fixtures/events";
import { setDeviceLanguage } from "../../../test/localization";
import { useEventsFeed } from "@/hooks/use-events-feed";

import EventScreen from ".";

jest.mock("@/hooks/use-events-feed");
jest.mock("expo-router", () => ({
  useLocalSearchParams: jest.fn(),
  router: { back: jest.fn(), canGoBack: jest.fn(), replace: jest.fn() },
}));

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
  } as unknown as ReturnType<typeof useEventsFeed>);
}

const dinner = event({
  id: "dinner-1",
  type: "dinner",
  date: "2027-09-26T18:00:00Z",
  booked: 4,
  capacity: 6,
});

describe("EventScreen", () => {
  beforeEach(() => {
    jest.mocked(useLocalSearchParams).mockReturnValue({ id: "dinner-1" });
    jest.mocked(router.canGoBack).mockReturnValue(true);
  });

  it("shows what, when, how full and where", async () => {
    feed({ data: { events: [dinner] } });

    await render(<EventScreen />);

    expect(screen.getByRole("header", { name: "Dinner" })).toBeOnTheScreen();
    expect(screen.getByText("2 spots left")).toBeOnTheScreen();
    expect(screen.getByText("4 of 6 booked")).toBeOnTheScreen();
    expect(
      screen.getByLabelText(/^When: Sunday, September 26, 2027 at /),
    ).toBeOnTheScreen();
    expect(screen.getByLabelText("Group: Up to 6 people")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Book" })).toBeEnabled();
  });

  it("can't be booked once full", async () => {
    feed({ data: { events: [{ ...dinner, booked: 6 }] } });

    await render(<EventScreen />);

    expect(screen.getByRole("button", { name: "Full" })).toBeDisabled();
  });

  it("says booking isn't open yet", async () => {
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
    feed({ data: { events: [dinner] } });
    await render(<EventScreen />);

    await userEvent.setup().press(screen.getByRole("button", { name: "Book" }));

    expect(alert).toHaveBeenCalledWith(
      "Booking opens soon",
      "You'll be able to book this event from the app.",
    );
  });

  it("goes back to the list", async () => {
    feed({ data: { events: [dinner] } });
    await render(<EventScreen />);

    await userEvent.setup().press(screen.getByRole("button", { name: "Back" }));

    expect(router.back).toHaveBeenCalled();
  });

  it("goes to the list from a link opened directly", async () => {
    jest.mocked(router.canGoBack).mockReturnValue(false);
    feed({ data: { events: [dinner] } });
    await render(<EventScreen />);

    await userEvent.setup().press(screen.getByRole("button", { name: "Back" }));

    expect(router.replace).toHaveBeenCalledWith("/");
  });

  it("waits for the feed when opened directly", async () => {
    feed({});

    await render(<EventScreen />);

    expect(screen.getByLabelText("Loading the event")).toBeOnTheScreen();
  });

  it("offers to retry when the feed fails", async () => {
    feed({ error: new Error("Network request failed") });
    await render(<EventScreen />);

    await userEvent
      .setup()
      .press(screen.getByRole("button", { name: "Try again" }));

    expect(refetch).toHaveBeenCalled();
  });

  it("says so when the event isn't in the feed anymore", async () => {
    jest.mocked(useLocalSearchParams).mockReturnValue({ id: "gone" });
    feed({ data: { events: [dinner] } });

    await render(<EventScreen />);

    expect(
      screen.getByText("This event isn't available anymore."),
    ).toBeOnTheScreen();
    expect(
      screen.getByRole("button", { name: "See the events" }),
    ).toBeOnTheScreen();
  });

  it("speaks the device's language", async () => {
    setDeviceLanguage("fr-FR");
    feed({ data: { events: [dinner] } });

    await render(<EventScreen />);

    expect(screen.getByRole("header", { name: "Dîner" })).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Réserver" })).toBeOnTheScreen();
  });
});
