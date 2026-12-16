import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { render, screen, userEvent } from "@testing-library/react-native";

import { event } from "../../../test/fixtures/events";
import { shareEvent } from "@/utils/events/share-event";

import { ShareEventButton } from ".";

jest.mock("@/utils/events/share-event");

const dinner = event({
  id: "dinner-1",
  type: "dinner",
  date: "2027-09-26T18:00:00Z",
});

describe("ShareEventButton", () => {
  beforeEach(() => {
    jest.mocked(shareEvent).mockReset();
  });

  it("shares what, when and where, with the link", async () => {
    jest.mocked(shareEvent).mockResolvedValue("shared");
    await render(<ShareEventButton event={dinner} />);

    await userEvent
      .setup()
      .press(screen.getByRole("button", { name: "Share this event" }));

    const [id, compose] = jest.mocked(shareEvent).mock.calls[0];
    expect(id).toBe("dinner-1");
    expect(compose("timeleftevents://event/dinner-1")).toMatch(
      /^Hey! I'm joining a Timeleft event, Dinner, Sunday, September 26, 2027 at .+ Here's the event: timeleftevents:\/\/event\/dinner-1$/,
    );
  });

  it("says the link is copied where there is no share sheet", async () => {
    jest.mocked(shareEvent).mockResolvedValue("copied");
    await render(<ShareEventButton event={dinner} />);

    await userEvent
      .setup()
      .press(screen.getByRole("button", { name: "Share this event" }));

    expect(
      await screen.findByRole("button", { name: "Link copied" }),
    ).toBeOnTheScreen();
  });

  it("isn't there once the event is over", async () => {
    await render(
      <ShareEventButton event={{ ...dinner, status: "past" as const }} />,
    );

    expect(screen.queryByRole("button")).not.toBeOnTheScreen();
  });
});
