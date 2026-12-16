import { describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react-native";

import { EventListSkeleton } from ".";

describe("EventListSkeleton", () => {
  it("says the events are loading", async () => {
    await render(<EventListSkeleton />);

    expect(screen.getByLabelText("Loading events")).toBeBusy();
  });
});
