import { describe, expect, it, jest } from "@jest/globals";
import { render, screen, userEvent } from "@testing-library/react-native";
import * as Haptics from "expo-haptics";

import { Button } from ".";

jest.mock("expo-haptics", () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: "light" },
}));

describe("Button", () => {
  it("is a button named by its label", async () => {
    await render(<Button label="Try again" onPress={() => {}} />);

    expect(screen.getByRole("button", { name: "Try again" })).toBeOnTheScreen();
  });

  it("acts when pressed, with a light tap as the finger lands", async () => {
    const onPress = jest.fn();
    await render(<Button label="Try again" onPress={onPress} />);

    await userEvent
      .setup()
      .press(screen.getByRole("button", { name: "Try again" }));

    expect(onPress).toHaveBeenCalledTimes(1);
    expect(Haptics.impactAsync).toHaveBeenCalledWith(
      Haptics.ImpactFeedbackStyle.Light,
    );
  });
});
