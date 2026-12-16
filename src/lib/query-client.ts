import { focusManager, QueryClient } from "@tanstack/react-query";
import { AppState, Platform } from "react-native";

/** One client for the app: the cache outlives screens, so going back to the list doesn't refetch. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Availability changes, but not every second: refetch after a minute at most.
      staleTime: 60 * 1000,
      retry: 2,
    },
  },
});

// On native, "window focus" never fires: treat the app returning to the foreground as focus,
// so stale queries refetch when the user comes back. The web keeps TanStack's default listener.
if (Platform.OS !== "web") {
  focusManager.setEventListener((setFocused) => {
    const subscription = AppState.addEventListener("change", (status) => {
      setFocused(status === "active");
    });
    return () => subscription.remove();
  });
}
