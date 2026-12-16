import { useQuery } from "@tanstack/react-query";
import * as Location from "expo-location";

export const currentCityQueryKey = ["current-city"] as const;

/** A position this recent is good enough for a city: no need to wake the GPS. */
const LAST_KNOWN_MAX_AGE = 30 * 60 * 1000;

/**
 * The city the user is in, asking for location permission the first time. `null` when they
 * decline, or when the position has no city; `undefined` while it is being resolved.
 */
export function useCurrentCity(): string | null | undefined {
  const { data } = useQuery({
    queryKey: currentCityQueryKey,
    queryFn: resolveCurrentCity,
    staleTime: Infinity,
    retry: false,
  });
  return data;
}

export async function resolveCurrentCity(): Promise<string | null> {
  const { granted } = await Location.requestForegroundPermissionsAsync();
  if (!granted) return null;

  const position =
    (await Location.getLastKnownPositionAsync({
      maxAge: LAST_KNOWN_MAX_AGE,
    })) ??
    (await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Low,
    }));
  const [address] = await Location.reverseGeocodeAsync(position.coords);
  return address?.city ?? address?.subregion ?? address?.region ?? null;
}
