import { useCallback, useMemo, useState } from "react";

export type Pagination<T> = {
  /** The first pages of `items`. */
  visible: readonly T[];
  /** `items` has more than `visible`. */
  hasMore: boolean;
  /** Shows the next page. Does nothing once everything is visible. */
  loadMore: () => void;
};

/**
 * Shows `items` a page at a time, for a long list that renders more as the user nears its end.
 * Starts over at the first page when `items` changes (another filter, new data), not when the
 * same list renders again: pass a memoized list, since a new array each render starts over.
 */
export function usePagination<T>(
  items: readonly T[],
  pageSize: number,
): Pagination<T> {
  const [paging, setPaging] = useState({ items, pages: 1 });

  // Reset during render rather than in an effect: the new list never shows with the old count.
  // https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes
  let pages = paging.pages;
  if (paging.items !== items) {
    pages = 1;
    setPaging({ items, pages });
  }

  const count = pages * pageSize;
  const hasMore = count < items.length;
  const visible = useMemo(() => items.slice(0, count), [items, count]);

  const loadMore = useCallback(() => {
    setPaging((current) =>
      current.items === items && current.pages * pageSize < items.length
        ? { items, pages: current.pages + 1 }
        : current,
    );
  }, [items, pageSize]);

  return { visible, hasMore, loadMore };
}
