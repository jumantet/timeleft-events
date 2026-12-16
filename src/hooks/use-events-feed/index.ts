import { useQuery } from "@tanstack/react-query";

import { fetchEventsFeed } from "@/utils/events/api";
import { parseEventsFeed } from "@/utils/events/parse-events-feed";

export const eventsQueryKey = ["events"] as const;

/**
 * The parsed feed, shared by the list and the event screen through the query cache. Parsing
 * happens once per fetch, not on every render.
 */
export function useEventsFeed({
  refetchOnMount = true,
}: {
  /** `false` reads the cache as it is: a screen opened from the list needs no new request. */
  refetchOnMount?: boolean;
} = {}) {
  return useQuery({
    queryKey: eventsQueryKey,
    refetchOnMount,
    queryFn: async ({ signal }) =>
      parseEventsFeed(await fetchEventsFeed(signal)),
  });
}
