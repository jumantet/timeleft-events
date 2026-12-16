import { describe, expect, it, jest } from "@jest/globals";
import { render, screen, userEvent } from "@testing-library/react-native";
import * as Haptics from "expo-haptics";
import { Alert } from "react-native";

import { event } from "../../../../../test/fixtures/events";

import { BookingBar } from ".";

jest.mock("expo-haptics");

const dinner = event({ booked: 4, capacity: 6 });

describe("BookingBar", () => {
  it("books an event with spots left, which says booking isn't open yet", async () => {
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
    await render(<BookingBar event={dinner} isOver={false} />);

    await userEvent.setup().press(screen.getByRole("button", { name: "Book" }));

    expect(alert).toHaveBeenCalledWith(
      "Booking opens soon",
      "You'll be able to book this event from the app.",
    );
  });

  it("takes a waitlist once full, and lets the user leave it", async () => {
    await render(
      <BookingBar event={{ ...dinner, booked: 6 }} isOver={false} />,
    );
    const user = userEvent.setup();

    await user.press(screen.getByRole("button", { name: "Join the waitlist" }));

    expect(screen.getByText(/You're on the waitlist/)).toBeOnTheScreen();
    expect(Haptics.notificationAsync).toHaveBeenCalledWith(
      Haptics.NotificationFeedbackType.Success,
    );

    await user.press(
      screen.getByRole("button", { name: "Leave the waitlist" }),
    );

    expect(screen.queryByText(/You're on the waitlist/)).not.toBeOnTheScreen();
  });

  it("has nothing to book once over", async () => {
    await render(<BookingBar event={dinner} isOver />);

    expect(screen.getByRole("button", { name: "Event over" })).toBeDisabled();
  });
});
