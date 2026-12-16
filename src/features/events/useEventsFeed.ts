import { useQuery } from '@tanstack/react-query';

import { fetchEventsFeed } from './api';
import { parseEventsFeed } from './parseEventsFeed';

export const eventsQueryKey = ['events'] as const;

/**
 * The parsed feed, shared by the list and the event screen through the query cache. Parsing
 * happens once per fetch, not on every render.
 */
export function useEventsFeed() {
  return useQuery({
    queryKey: eventsQueryKey,
    queryFn: async ({ signal }) => parseEventsFeed(await fetchEventsFeed(signal)),
  });
}
