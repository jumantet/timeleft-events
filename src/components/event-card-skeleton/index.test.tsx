import { describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react-native";

import { EventCardSkeleton } from ".";

describe("EventCardSkeleton", () => {
  it("is hidden from screen readers: the screen says it is loading", async () => {
    await render(<EventCardSkeleton />);

    expect(screen.queryByTestId("event-card-skeleton")).toBeNull();
    expect(
      screen.getByTestId("event-card-skeleton", {
        includeHiddenElements: true,
      }),
    ).not.toBeVisible();
  });
});
