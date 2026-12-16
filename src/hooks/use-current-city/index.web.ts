/**
 * On the web, expo-location can't turn a position into a city (no reverse geocoding), so the
 * user isn't asked for a permission we couldn't use: the header shows the logo.
 */
export function useCurrentCity(): string | null | undefined {
  return null;
}
