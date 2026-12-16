import { describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react-native";

import { colors, typography } from "@/theme";

import { Text } from ".";

describe("Text", () => {
  it("is body text in the primary color by default", async () => {
    await render(<Text>Hello</Text>);

    expect(screen.getByText("Hello")).toHaveStyle({
      ...typography.body,
      color: colors.text.primary,
    });
  });

  it("takes a style of the type scale and a color", async () => {
    await render(
      <Text variant="titleS" color={colors.text.secondary}>
        Hello
      </Text>,
    );

    expect(screen.getByText("Hello")).toHaveStyle({
      ...typography.titleS,
      color: colors.text.secondary,
    });
  });

  it("lets a style of its own win", async () => {
    await render(<Text style={{ textAlign: "center" }}>Hello</Text>);

    expect(screen.getByText("Hello")).toHaveStyle({ textAlign: "center" });
  });
});
