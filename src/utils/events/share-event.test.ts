import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import * as Clipboard from "expo-clipboard";
import * as Linking from "expo-linking";
import { Platform, Share } from "react-native";

import { eventLink, shareEvent } from "./share-event";

jest.mock("expo-linking", () => ({
  createURL: (path: string) => `timeleftevents:/${path}`,
}));
jest.mock("expo-clipboard", () => ({
  setStringAsync: jest.fn(() => Promise.resolve(true)),
}));

describe("eventLink", () => {
  it("links to the event's screen, its id made safe for a URL", () => {
    expect(eventLink("a b/c")).toBe("timeleftevents://event/a%20b%2Fc");
    expect(Linking.createURL("/event/1")).toBe("timeleftevents://event/1");
  });
});

describe("shareEvent", () => {
  const share = jest.spyOn(Share, "share");

  beforeEach(() => {
    share.mockReset();
  });

  it("shares the message with the link inside it", async () => {
    Platform.OS = "ios";
    share.mockResolvedValue({
      action: Share.sharedAction,
      activityType: undefined,
    });

    expect(await shareEvent("42", (url) => `Join me: ${url}`)).toBe("shared");
    expect(share).toHaveBeenCalledWith({
      message: "Join me: timeleftevents://event/42",
    });
  });

  it("says when the sheet was closed without sharing", async () => {
    Platform.OS = "android";
    share.mockResolvedValue({
      action: Share.dismissedAction,
      activityType: undefined,
    });

    expect(await shareEvent("42", (url) => url)).toBe("dismissed");
  });

  it("copies the link in a browser with no share sheet", async () => {
    Platform.OS = "web";
    share.mockRejectedValue(new Error("Share is not supported"));

    expect(await shareEvent("42", (url) => url)).toBe("copied");
    expect(Clipboard.setStringAsync).toHaveBeenCalledWith(
      "timeleftevents://event/42",
    );
  });
});
