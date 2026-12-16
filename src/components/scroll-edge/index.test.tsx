import { describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react-native";
import { StyleSheet } from "react-native";

import { ScrollEdge } from ".";

describe("ScrollEdge", () => {
  it("lies over the list without taking its touches", async () => {
    await render(<ScrollEdge />);

    const edge = screen.getByTestId("scroll-edge");
    expect(edge.props.pointerEvents).toBe("none");
    expect(StyleSheet.flatten(edge.props.style)).toMatchObject({
      position: "absolute",
      top: 0,
    });
  });
});
