import { describe, expect, it, jest } from "@jest/globals";
import { render, screen, userEvent } from "@testing-library/react-native";
import { router } from "expo-router";

import NotFoundScreen from ".";

jest.mock("expo-haptics");
jest.mock("expo-router", () => ({
  router: { replace: jest.fn() },
  Stack: { Screen: () => null },
}));

describe("NotFoundScreen", () => {
  it("says the screen doesn't exist, with the way home", async () => {
    await render(<NotFoundScreen />);

    expect(screen.getByText("This screen doesn’t exist.")).toBeOnTheScreen();
    await userEvent
      .setup()
      .press(screen.getByRole("button", { name: "Go to home screen" }));
    expect(router.replace).toHaveBeenCalledWith("/");
  });
});
