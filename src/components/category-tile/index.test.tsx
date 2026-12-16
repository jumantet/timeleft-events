import { describe, expect, it } from "@jest/globals";
import { render } from "@testing-library/react-native";

import { categoryColors, colors } from "@/theme";

import { CategoryTile } from ".";

describe("CategoryTile", () => {
  it("uses the category's color", async () => {
    const { root } = await render(<CategoryTile category="run" />);

    expect(root).toHaveStyle({ backgroundColor: categoryColors.run.tile });
  });

  it("is neutral for a type without a category", async () => {
    const { root } = await render(<CategoryTile category={null} />);

    expect(root).toHaveStyle({ backgroundColor: colors.background.chip });
  });

  it("is hidden from screen readers: the card says the type", async () => {
    const { root } = await render(<CategoryTile category="dinner" />);

    expect(root).not.toBeVisible();
  });
});
