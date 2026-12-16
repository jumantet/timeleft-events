import { describe, expect, it } from "@jest/globals";
import { render, screen, userEvent } from "@testing-library/react-native";
import { useState } from "react";
import { useSharedValue } from "react-native-reanimated";

import { SearchField } from ".";

/** The field as its parent drives it: open state and text held above it. */
function Harness({ initial = "" }: { initial?: string }) {
  const [value, setValue] = useState(initial);
  const [open, setOpen] = useState(initial !== "");
  const progress = useSharedValue(open ? 1 : 0);
  return (
    <SearchField
      value={value}
      onChangeText={setValue}
      open={open}
      onOpenChange={setOpen}
      progress={progress}
      label="Search events"
      placeholder="Type, zone or city"
      closeLabel="Close the search"
    />
  );
}

describe("SearchField", () => {
  it("is a magnifier button while closed, with no field to type in", async () => {
    await render(<Harness />);

    expect(
      screen.getByRole("button", { name: "Search events" }),
    ).toBeOnTheScreen();
    expect(
      screen.queryByPlaceholderText("Type, zone or city"),
    ).not.toBeOnTheScreen();
  });

  it("opens into a field to type in", async () => {
    await render(<Harness />);
    const user = userEvent.setup();

    await user.press(screen.getByRole("button", { name: "Search events" }));
    await user.type(screen.getByPlaceholderText("Type, zone or city"), "paris");

    expect(screen.getByDisplayValue("paris")).toBeOnTheScreen();
  });

  it("clears the search and closes with the cross", async () => {
    await render(<Harness initial="paris" />);

    await userEvent
      .setup()
      .press(screen.getByRole("button", { name: "Close the search" }));

    expect(screen.queryByDisplayValue("paris")).not.toBeOnTheScreen();
    expect(
      screen.queryByPlaceholderText("Type, zone or city"),
    ).not.toBeOnTheScreen();
  });
});
