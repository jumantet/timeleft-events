import { describe, expect, it, jest } from "@jest/globals";
import { act, renderHook, waitFor } from "@testing-library/react-native";
import { AccessibilityInfo } from "react-native";

import { useReduceMotion } from ".";

describe("useReduceMotion", () => {
  it("follows the OS setting, and its changes", async () => {
    jest
      .spyOn(AccessibilityInfo, "isReduceMotionEnabled")
      .mockResolvedValue(true);
    let onChange: ((enabled: boolean) => void) | undefined;
    const remove = jest.fn();
    jest
      .spyOn(AccessibilityInfo, "addEventListener")
      .mockImplementation((_event, handler) => {
        onChange = handler as (enabled: boolean) => void;
        return { remove } as unknown as ReturnType<
          typeof AccessibilityInfo.addEventListener
        >;
      });

    const { result, unmount } = await renderHook(() => useReduceMotion());

    await waitFor(() => expect(result.current).toBe(true));

    await act(() => onChange?.(false));
    expect(result.current).toBe(false);

    await unmount();
    expect(remove).toHaveBeenCalled();
  });
});
