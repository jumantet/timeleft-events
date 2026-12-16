import { describe, expect, it, jest } from "@jest/globals";
import { render, screen, userEvent } from "@testing-library/react-native";

import { event } from "../../../test/fixtures/events";
import { setDeviceLanguage } from "../../../test/localization";
import type { DateFormat } from "@/utils/events/format-event";

import { EventCard } from ".";

const dateFormat: DateFormat = {
  locale: "en-US",
  timeZone: "UTC",
  hour12: true,
};

describe("EventCard", () => {
  it("shows the date, the type and time, and the place", async () => {
    await render(<EventCard event={event()} dateFormat={dateFormat} />);

    expect(screen.getByText("Sunday, September 26, 2027")).toBeOnTheScreen();
    expect(screen.getByText(/^Dinner · 6:00\sPM UTC$/)).toBeOnTheScreen();
    expect(screen.getByText("11th, Paris")).toBeOnTheScreen();
  });

  it("writes a type without a category as the feed does", async () => {
    await render(
      <EventCard event={event({ type: "brunch" })} dateFormat={dateFormat} />,
    );

    expect(screen.getByText(/^Brunch · /)).toBeOnTheScreen();
  });

  it.each([
    [40, "10 spots left"],
    [49, "1 spot left"],
    [50, "Full"],
  ])('with %i of 50 booked, says "%s"', async (booked, seats) => {
    await render(
      <EventCard
        event={event({ booked, capacity: 50 })}
        dateFormat={dateFormat}
      />,
    );

    expect(screen.getByText(seats)).toBeOnTheScreen();
  });

  it("shows no status for an upcoming event", async () => {
    await render(<EventCard event={event()} dateFormat={dateFormat} />);

    expect(screen.queryByText("Upcoming")).toBeNull();
  });

  it.each([
    ["past", "Past"],
    ["cancelled", "Cancelled"],
  ])(
    "shows how many booked a %s event, not the spots left",
    async (status, label) => {
      await render(
        <EventCard
          event={event({ status, booked: 40, capacity: 50 })}
          dateFormat={dateFormat}
        />,
      );

      expect(screen.getByText(label)).toBeOnTheScreen();
      expect(screen.getByText("40 of 50 booked")).toBeOnTheScreen();
      expect(screen.queryByText("10 spots left")).toBeNull();
    },
  );

  it("reads as one sentence to screen readers", async () => {
    await render(<EventCard event={event()} dateFormat={dateFormat} />);

    const card = screen.getByRole("button");
    expect(card.props.accessibilityLabel).toMatch(
      /^Dinner, Sunday, September 26, 2027 at 6:00\sPM UTC\. 11th, Paris\. 10 spots left, 40 of 50 booked\. Upcoming$/,
    );
    expect(card.props.accessibilityHint).toBe("Opens the event");
  });

  it("passes its event when pressed", async () => {
    const onPress = jest.fn();
    const shown = event();
    await render(
      <EventCard event={shown} dateFormat={dateFormat} onPress={onPress} />,
    );

    await userEvent.setup().press(screen.getByRole("button"));

    expect(onPress).toHaveBeenCalledWith(shown);
  });

  it("speaks the device's language", async () => {
    setDeviceLanguage("fr-FR");

    await render(
      <EventCard
        event={event({ status: "cancelled" })}
        dateFormat={{ locale: "fr-FR", timeZone: "UTC" }}
      />,
    );

    expect(screen.getByText("Dimanche 26 septembre 2027")).toBeOnTheScreen();
    expect(screen.getByText("Dîner · 18:00 UTC")).toBeOnTheScreen();
    expect(screen.getByText("Annulé")).toBeOnTheScreen();
    expect(screen.getByText("40 sur 50 réservées")).toBeOnTheScreen();
  });
});
