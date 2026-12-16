import { describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react-native";
import { Text } from "react-native";

import { TopBar } from ".";

describe("TopBar", () => {
  it("holds what goes on each side", async () => {
    await render(
      <TopBar left={<Text>Back</Text>} right={<Text>Share</Text>} />,
    );

    expect(screen.getByText("Back")).toBeOnTheScreen();
    expect(screen.getByText("Share")).toBeOnTheScreen();
  });
});
