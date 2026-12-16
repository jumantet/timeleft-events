import { describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react-native";

import { event } from "../../../../../test/fixtures/events";

import { EventDetails } from ".";

const dinner = event({
  type: "dinner",
  date: "2027-09-26T18:00:00Z",
  booked: 4,
  capacity: 6,
});

describe("EventDetails", () => {
  it("shows what, how full and where", async () => {
    await render(<EventDetails event={dinner} isOver={false} />);

    expect(screen.getByRole("header", { name: "Dinner" })).toBeOnTheScreen();
    expect(screen.getByText("2 spots left")).toBeOnTheScreen();
    expect(screen.getByText("4 of 6 booked")).toBeOnTheScreen();
    expect(screen.getByLabelText(/^Where: /)).toBeOnTheScreen();
    expect(screen.getByLabelText("Group: Up to 6 people")).toBeOnTheScreen();
  });

  it("says when it's full", async () => {
    await render(
      <EventDetails event={{ ...dinner, booked: 6 }} isOver={false} />,
    );

    expect(screen.getByText("Full")).toBeOnTheScreen();
  });

  it("says when it's over, instead of the spots left", async () => {
    await render(<EventDetails event={dinner} isOver />);

    expect(screen.getByText("This event is over")).toBeOnTheScreen();
    expect(screen.queryByText("2 spots left")).not.toBeOnTheScreen();
  });
});
