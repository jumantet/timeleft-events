import { describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react-native";

import { TimeleftLogo } from ".";

describe("TimeleftLogo", () => {
  it("is named for screen readers", async () => {
    await render(<TimeleftLogo />);

    expect(screen.getByRole("image", { name: "Timeleft" })).toBeOnTheScreen();
  });

  it("keeps the wordmark proportions", async () => {
    await render(<TimeleftLogo height={231} />);

    expect(screen.getByRole("image")).toHaveStyle({ width: 815, height: 231 });
  });
});
