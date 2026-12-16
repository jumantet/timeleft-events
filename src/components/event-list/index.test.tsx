import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { event } from "../../../test/fixtures/events";
import { setDeviceLanguage } from "../../../test/localization";
import type { DateFormat } from "@/utils/events/format-event";

import { EventList } from ".";

// Wednesday, December 16, 2026 (tests run in UTC).
const now = Date.UTC(2026, 11, 16, 12);
const dateFormat: DateFormat = {
  locale: "en-US",
  timeZone: "UTC",
  firstWeekday: 2,
};

const events = [
  event({ id: "far", date: "2027-01-08T19:00:00Z" }),
  event({ id: "next-week", date: "2026-12-22T19:00:00Z", type: "run" }),
  event({ id: "this-week", date: "2026-12-17T19:00:00Z", type: "coffee" }),
];

/** The week titles, in order. */
function weekHeaders() {
  return screen
    .getAllByRole("header")
    .map((header) => header.props.children as string);
}

describe("EventList", () => {
  beforeEach(() => {
    jest.spyOn(Date, "now").mockReturnValue(now);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("puts the events under their week, the closest first", async () => {
    await render(<EventList events={events} dateFormat={dateFormat} />);

    expect(weekHeaders()).toEqual([
      "This week",
      "Next week",
      "Week of January 4, 2027",
    ]);
  });

  it("shows a card per event", async () => {
    await render(<EventList events={events} dateFormat={dateFormat} />);

    expect(screen.getAllByRole("button")).toHaveLength(3);
  });

  it("puts events already over this week after the upcoming ones", async () => {
    await render(
      <EventList
        events={[
          ...events,
          event({ id: "over", date: "2026-12-14T19:00:00Z" }),
        ]}
        dateFormat={dateFormat}
      />,
    );

    expect(weekHeaders()).toEqual([
      "This week",
      "Next week",
      "Week of January 4, 2027",
      "Earlier this week",
    ]);
  });

  it("says so when there is no event", async () => {
    await render(<EventList events={[]} dateFormat={dateFormat} />);

    expect(
      screen.getByText("No events for now. Pull down to refresh."),
    ).toBeOnTheScreen();
  });

  it("speaks the device's language", async () => {
    setDeviceLanguage("fr-FR");

    await render(
      <EventList
        events={events}
        dateFormat={{ ...dateFormat, locale: "fr-FR" }}
      />,
    );

    expect(weekHeaders()).toEqual([
      "Cette semaine",
      "La semaine prochaine",
      "Semaine du 4 janvier 2027",
    ]);
  });

  it("ends with a spinner and asks for more while more events follow", async () => {
    const onEndReached = jest.fn();
    await render(
      <EventList
        events={events}
        dateFormat={dateFormat}
        hasMore
        onEndReached={onEndReached}
      />,
    );

    await fireEvent(screen.getByTestId("event-list"), "endReached");

    expect(screen.getByLabelText("Loading more events")).toBeOnTheScreen();
    expect(onEndReached).toHaveBeenCalledTimes(1);
  });

  it("has no spinner once every event is there", async () => {
    await render(<EventList events={events} dateFormat={dateFormat} />);

    expect(screen.queryByLabelText("Loading more events")).toBeNull();
  });
});
