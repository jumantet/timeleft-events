import { describe, expect, it, jest } from "@jest/globals";
import { render, screen, userEvent } from "@testing-library/react-native";
import { X } from "lucide-react-native";

import { IconButton } from ".";

describe("IconButton", () => {
  it("is a button named by its label, not its icon", async () => {
    const onPress = jest.fn();
    await render(<IconButton icon={X} label="Close" onPress={onPress} />);

    await userEvent
      .setup()
      .press(screen.getByRole("button", { name: "Close" }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
