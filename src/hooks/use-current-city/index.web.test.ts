import { describe, expect, it } from "@jest/globals";

import { useCurrentCity } from "./index.web";

describe("useCurrentCity on the web", () => {
  it("never asks: the web can't turn a position into a city", () => {
    expect(useCurrentCity()).toBeNull();
  });
});
