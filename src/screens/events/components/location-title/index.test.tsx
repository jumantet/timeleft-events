import { describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react-native";

import { setDeviceLanguage } from "../../../../../test/localization";

import { LocationTitle } from ".";

describe("LocationTitle", () => {
  it("shows the user's city", async () => {
    await render(<LocationTitle city="Lisboa" />);

    expect(
      screen.getByRole("header", { name: "You are in Lisboa" }),
    ).toBeOnTheScreen();
  });

  it.each([[null], [undefined]])(
    "shows the logo when the city is %p",
    async (city) => {
      await render(<LocationTitle city={city} />);

      expect(screen.getByRole("image", { name: "Timeleft" })).toBeOnTheScreen();
    },
  );

  it("speaks the device's language", async () => {
    setDeviceLanguage("fr-FR");

    await render(<LocationTitle city="Paris" />);

    expect(
      screen.getByRole("header", { name: "Vous êtes à Paris" }),
    ).toBeOnTheScreen();
  });
});
