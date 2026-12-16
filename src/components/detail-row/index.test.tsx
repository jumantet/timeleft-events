import { describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react-native";
import { MapPin } from "lucide-react-native";

import { DetailRow } from ".";

describe("DetailRow", () => {
  it("reads as one fact: its label, then its value", async () => {
    await render(
      <DetailRow icon={MapPin} label="Where" value="Soho, London" />,
    );

    expect(screen.getByLabelText("Where: Soho, London")).toBeOnTheScreen();
    expect(screen.getByText("Soho, London")).toBeOnTheScreen();
  });
});
