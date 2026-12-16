import { describe, expect, it } from "@jest/globals";
import { act, renderHook } from "@testing-library/react-native";

import { usePagination } from ".";

const numbers = (count: number, from = 0) =>
  Array.from({ length: count }, (_, index) => from + index);

// One array per list: the hook starts over whenever it gets a new one.
const hundredTwenty = numbers(120);
const twenty = numbers(20);

describe("usePagination", () => {
  it("shows the first page", async () => {
    const { result } = await renderHook(() => usePagination(hundredTwenty, 50));

    expect(result.current.visible).toHaveLength(50);
    expect(result.current.hasMore).toBe(true);
  });

  it("adds a page at a time, up to the end", async () => {
    const { result } = await renderHook(() => usePagination(hundredTwenty, 50));

    await act(() => result.current.loadMore());
    expect(result.current.visible).toHaveLength(100);

    await act(() => result.current.loadMore());
    expect(result.current.visible).toEqual(numbers(120));
    expect(result.current.hasMore).toBe(false);

    await act(() => result.current.loadMore());
    expect(result.current.visible).toHaveLength(120);
  });

  it("shows everything at once when it fits in a page", async () => {
    const { result } = await renderHook(() => usePagination(twenty, 50));

    expect(result.current.visible).toHaveLength(20);
    expect(result.current.hasMore).toBe(false);
  });

  it("starts over at the first page when the list changes", async () => {
    const { result, rerender } = await renderHook(
      ({ items }: { items: number[] }) => usePagination(items, 50),
      { initialProps: { items: numbers(120) } },
    );
    await act(() => result.current.loadMore());

    const filtered = numbers(80, 1000);
    await rerender({ items: filtered });

    expect(result.current.visible).toEqual(filtered.slice(0, 50));
  });

  it("keeps its page when the same list renders again", async () => {
    const items = numbers(120);
    const { result, rerender } = await renderHook(
      ({ list }: { list: number[] }) => usePagination(list, 50),
      { initialProps: { list: items } },
    );
    await act(() => result.current.loadMore());

    await rerender({ list: items });

    expect(result.current.visible).toHaveLength(100);
  });

  it("keeps its page when the list changes under the same key", async () => {
    const { result, rerender } = await renderHook(
      ({ list }: { list: number[] }) => usePagination(list, 50, "dinner"),
      { initialProps: { list: hundredTwenty } },
    );
    await act(() => result.current.loadMore());

    // A refresh: new events, same filters.
    await rerender({ list: numbers(130) });

    expect(result.current.visible).toHaveLength(100);
  });
});
