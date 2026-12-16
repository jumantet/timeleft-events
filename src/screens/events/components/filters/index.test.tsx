import { describe, expect, it, jest } from "@jest/globals";
import { render, screen, userEvent } from "@testing-library/react-native";

import { setDeviceLanguage } from "../../../../../test/localization";
import type { EventCategory } from "@/theme";
import type { DatePeriod } from "@/utils/events/filter-events";

import { EventFilters } from ".";

async function renderFilters(
  selected: EventCategory[] = [],
  period: DatePeriod | null = null,
) {
  const onChange = jest.fn();
  const onPeriodChange = jest.fn();
  await render(
    <EventFilters
      period={period}
      onPeriodChange={onPeriodChange}
      categories={["dinner", "drinks", "run"]}
      selected={selected}
      onChange={onChange}
    />,
  );
  return { onChange, onPeriodChange };
}

describe("EventFilters", () => {
  it("offers a chip per category", async () => {
    await renderFilters();

    expect(
      screen
        .getAllByRole("checkbox")
        .map((chip) => chip.props.accessibilityLabel),
    ).toEqual(["Dinner", "Drinks", "Run"]);
  });

  it("shows which chips are picked", async () => {
    await renderFilters(["drinks"]);

    expect(screen.getByRole("checkbox", { name: "Drinks" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Dinner" })).not.toBeChecked();
  });

  it("adds a chip to those already picked", async () => {
    const { onChange } = await renderFilters(["dinner"]);

    await userEvent
      .setup()
      .press(screen.getByRole("checkbox", { name: "Run" }));

    expect(onChange).toHaveBeenCalledWith(["dinner", "run"]);
  });

  it("takes a picked chip off when tapped again", async () => {
    const { onChange } = await renderFilters(["dinner", "run"]);

    await userEvent
      .setup()
      .press(screen.getByRole("checkbox", { name: "Dinner" }));

    expect(onChange).toHaveBeenCalledWith(["run"]);
  });

  it("speaks the device's language", async () => {
    setDeviceLanguage("fr-FR");

    await renderFilters();

    expect(screen.getByRole("checkbox", { name: "Apéro" })).toBeOnTheScreen();
  });

  it("offers the date chips above, as one choice", async () => {
    await renderFilters([], "week");

    expect(
      screen.getAllByRole("radio").map((chip) => chip.props.accessibilityLabel),
    ).toEqual(["Today", "This week", "This month", "Past"]);
    expect(screen.getByRole("radio", { name: "This week" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Today" })).not.toBeChecked();
  });

  it("picks a date range in place of the one picked", async () => {
    const { onPeriodChange } = await renderFilters([], "week");

    await userEvent.setup().press(screen.getByRole("radio", { name: "Today" }));

    expect(onPeriodChange).toHaveBeenCalledWith("today");
  });

  it("shows every date when the picked range is tapped again", async () => {
    const { onPeriodChange } = await renderFilters([], "month");

    await userEvent
      .setup()
      .press(screen.getByRole("radio", { name: "This month" }));

    expect(onPeriodChange).toHaveBeenCalledWith(null);
  });
});
