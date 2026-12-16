import { describe, expect, it, jest } from "@jest/globals";
import { render, screen, userEvent } from "@testing-library/react-native";
import { Utensils } from "lucide-react-native";

import { colors } from "@/theme";

import { FilterChip } from ".";

describe("FilterChip", () => {
  it("tells screen readers whether it is picked", async () => {
    await render(<FilterChip label="Dinner" selected onPress={() => {}} />);

    expect(screen.getByRole("checkbox", { name: "Dinner" })).toBeChecked();
  });

  it("is sand when off and ink when on", async () => {
    const { rerender } = await render(
      <FilterChip label="Paris" selected={false} onPress={() => {}} />,
    );
    expect(screen.getByRole("checkbox")).toHaveStyle({
      backgroundColor: colors.background.chip,
    });

    await rerender(<FilterChip label="Paris" selected onPress={() => {}} />);

    expect(screen.getByRole("checkbox")).toHaveStyle({
      backgroundColor: colors.background.inverse,
    });
  });

  it("calls onPress when tapped", async () => {
    const onPress = jest.fn();
    await render(<FilterChip label="Run" selected={false} onPress={onPress} />);

    await userEvent.setup().press(screen.getByRole("checkbox"));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it.each([
    [false, colors.text.primary],
    [true, colors.text.inverse],
  ])(
    "draws its icon like its label when picked is %p",
    async (selected, color) => {
      await render(
        <FilterChip
          label="Dinner"
          icon={Utensils}
          selected={selected}
          onPress={() => {}}
        />,
      );

      expect(
        screen.getByRole("checkbox", { name: "Dinner" }).children[0],
      ).toHaveProp("stroke", color);
    },
  );
});
