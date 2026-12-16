import { describe, expect, it } from "@jest/globals";

import { getAvailability } from "./availability";

describe("getAvailability", () => {
  it("counts the seats left", () => {
    expect(getAvailability({ booked: 40, capacity: 50 })).toEqual({
      spotsLeft: 10,
      fillRatio: 0.8,
      isFull: false,
      isAlmostFull: true,
    });
  });

  it("is full when every seat is booked", () => {
    expect(getAvailability({ booked: 12, capacity: 12 })).toMatchObject({
      spotsLeft: 0,
      isFull: true,
    });
  });

  it("treats an overbooked event as full, never below zero seats", () => {
    expect(getAvailability({ booked: 16, capacity: 12 })).toEqual({
      spotsLeft: 0,
      fillRatio: 1,
      isFull: true,
      isAlmostFull: false,
    });
  });

  it("treats an event without capacity as full", () => {
    expect(getAvailability({ booked: 0, capacity: 0 })).toMatchObject({
      isFull: true,
      fillRatio: 1,
    });
  });

  it("is not almost full under 80% booked", () => {
    expect(getAvailability({ booked: 7, capacity: 10 }).isAlmostFull).toBe(
      false,
    );
  });
});
