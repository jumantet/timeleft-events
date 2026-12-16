import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// The server snapshot is used during static rendering and hydration, the client one after.
export function useClientOnlyValue<S, C>(server: S, client: C): S | C {
  const isClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return isClient ? client : server;
}
