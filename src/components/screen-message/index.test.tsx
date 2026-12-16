import { describe, expect, it, jest } from "@jest/globals";
import { render, screen, userEvent } from "@testing-library/react-native";

import { ScreenMessage } from ".";

jest.mock("expo-haptics");

describe("ScreenMessage", () => {
  it("says what happened, with the way out", async () => {
    const onPress = jest.fn();
    await render(
      <ScreenMessage
        message="Nothing matches."
        action={{ label: "Clear the filters", onPress }}
      />,
    );

    expect(screen.getByText("Nothing matches.")).toBeOnTheScreen();
    await userEvent
      .setup()
      .press(screen.getByRole("button", { name: "Clear the filters" }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("can be a message alone", async () => {
    await render(<ScreenMessage message="Nothing yet." />);

    expect(screen.queryByRole("button")).not.toBeOnTheScreen();
  });
});
