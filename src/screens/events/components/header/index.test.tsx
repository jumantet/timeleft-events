import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { render, screen, userEvent } from "@testing-library/react-native";
import { useState } from "react";

import { setDeviceLanguage } from "../../../../../test/localization";
import { useCurrentCity } from "@/hooks/use-current-city";

import { EventsHeader } from ".";

jest.mock("@/hooks/use-current-city");

/** The header with the search kept in state, as the events screen keeps it. */
function SearchableHeader({
  onSearch,
}: {
  onSearch: (search: string) => void;
}) {
  const [search, setSearch] = useState("");
  return (
    <EventsHeader
      search={search}
      onSearchChange={(next) => {
        setSearch(next);
        onSearch(next);
      }}
    />
  );
}

describe("EventsHeader", () => {
  beforeEach(() => {
    jest.mocked(useCurrentCity).mockReturnValue("Paris");
  });

  it("shows the city, and a button to search", async () => {
    await render(<EventsHeader search="" onSearchChange={() => {}} />);

    expect(
      screen.getByRole("header", { name: "You are in Paris" }),
    ).toBeOnTheScreen();
    expect(
      screen.getByRole("button", { name: "Search events" }),
    ).toBeOnTheScreen();
  });

  it("opens the field and sends what is typed", async () => {
    const onSearch = jest.fn();
    await render(<SearchableHeader onSearch={onSearch} />);
    const user = userEvent.setup();

    await user.press(screen.getByRole("button", { name: "Search events" }));
    await user.type(screen.getByLabelText("Search events"), "pa");

    expect(onSearch).toHaveBeenLastCalledWith("pa");
    expect(
      screen.getByRole("button", { name: "Close the search" }),
    ).toBeOnTheScreen();
  });

  it("clears the search when closed", async () => {
    const onSearchChange = jest.fn();
    await render(
      <EventsHeader search="paris" onSearchChange={onSearchChange} />,
    );

    await userEvent
      .setup()
      .press(screen.getByRole("button", { name: "Close the search" }));

    expect(onSearchChange).toHaveBeenCalledWith("");
  });

  it("speaks the device's language", async () => {
    setDeviceLanguage("fr-FR");

    await render(<EventsHeader search="" onSearchChange={() => {}} />);

    expect(
      screen.getByRole("button", { name: "Rechercher des événements" }),
    ).toBeOnTheScreen();
  });
});
