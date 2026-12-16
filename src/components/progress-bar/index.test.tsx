import { describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react-native";

import { ProgressBar } from ".";

describe("ProgressBar", () => {
  it("exposes its value to screen readers", async () => {
    await render(<ProgressBar value={0.8} />);

    expect(screen.getByRole("progressbar")).toHaveAccessibilityValue({
      min: 0,
      max: 100,
      now: 80,
    });
  });

  it.each([
    [-0.5, 0],
    [1.4, 100],
  ])("clamps %p to %p percent", async (value, now) => {
    await render(<ProgressBar value={value} />);

    expect(screen.getByRole("progressbar")).toHaveAccessibilityValue({ now });
  });

  it("gives its final value to screen readers while it fills up", async () => {
    await render(<ProgressBar value={0.4} animateIn delay={300} />);

    expect(screen.getByRole("progressbar")).toHaveAccessibilityValue({
      now: 40,
    });
  });
});
