import { describe, expect, it, jest } from "@jest/globals";
import { render, screen, userEvent } from "@testing-library/react-native";
import { router } from "expo-router";

import { setDeviceLanguage } from "../../../test/localization";

import { BackButton } from ".";

jest.mock("expo-router", () => ({
  router: { back: jest.fn(), canGoBack: jest.fn(), replace: jest.fn() },
}));

describe("BackButton", () => {
  it("goes back where the user came from", async () => {
    jest.mocked(router.canGoBack).mockReturnValue(true);
    await render(<BackButton />);

    await userEvent.setup().press(screen.getByRole("button", { name: "Back" }));

    expect(router.back).toHaveBeenCalled();
  });

  it("goes to the list from a link opened directly", async () => {
    jest.mocked(router.canGoBack).mockReturnValue(false);
    await render(<BackButton />);

    await userEvent.setup().press(screen.getByRole("button", { name: "Back" }));

    expect(router.replace).toHaveBeenCalledWith("/");
  });

  it("speaks the device's language", async () => {
    setDeviceLanguage("fr-FR");
    await render(<BackButton />);

    expect(screen.getByRole("button", { name: "Retour" })).toBeOnTheScreen();
    setDeviceLanguage("en-US");
  });
});
