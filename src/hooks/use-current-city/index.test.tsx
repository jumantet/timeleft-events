import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import * as Location from "expo-location";

import { resolveCurrentCity } from ".";

jest.mock("expo-location", () => ({
  Accuracy: { Low: 2 },
  requestForegroundPermissionsAsync: jest.fn(),
  getLastKnownPositionAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
  reverseGeocodeAsync: jest.fn(),
}));

const position = {
  coords: { latitude: 48.85, longitude: 2.35 },
} as Location.LocationObject;

function grant(granted: boolean) {
  jest
    .mocked(Location.requestForegroundPermissionsAsync)
    .mockResolvedValue({ granted } as Location.LocationPermissionResponse);
}

function address(fields: Partial<Location.LocationGeocodedAddress>) {
  jest
    .mocked(Location.reverseGeocodeAsync)
    .mockResolvedValue([fields as Location.LocationGeocodedAddress]);
}

describe("resolveCurrentCity", () => {
  beforeEach(() => {
    jest.mocked(Location.getLastKnownPositionAsync).mockResolvedValue(position);
  });

  it("gives no city when the user declines", async () => {
    grant(false);

    expect(await resolveCurrentCity()).toBeNull();
    expect(Location.getCurrentPositionAsync).not.toHaveBeenCalled();
  });

  it("names the city of a recent known position, without waking the GPS", async () => {
    grant(true);
    address({ city: "Paris" });

    expect(await resolveCurrentCity()).toBe("Paris");
    expect(Location.getCurrentPositionAsync).not.toHaveBeenCalled();
  });

  it("asks for a rough position when none is known", async () => {
    grant(true);
    jest.mocked(Location.getLastKnownPositionAsync).mockResolvedValue(null);
    jest.mocked(Location.getCurrentPositionAsync).mockResolvedValue(position);
    address({ city: "Paris" });

    expect(await resolveCurrentCity()).toBe("Paris");
    expect(Location.getCurrentPositionAsync).toHaveBeenCalledWith({
      accuracy: Location.Accuracy.Low,
    });
  });

  it("falls back to the area when the address has no city", async () => {
    grant(true);
    address({ city: null, subregion: null, region: "Île-de-France" });

    expect(await resolveCurrentCity()).toBe("Île-de-France");
  });
});
