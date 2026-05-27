import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";
import { fixtureAnimals } from "@/lib/reptiles/fixtures";
import { AnimalDetailPage } from "./animal-detail-page";

describe("AnimalDetailPage", () => {
  test("renders the approved tab order and neutral unknown copy", () => {
    render(<AnimalDetailPage animal={fixtureAnimals[0]} />);

    expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual([
      "Passport",
      "Timeline",
      "Genetics",
      "Breeding",
      "Files",
    ]);
    expect(screen.getByText("父系未記錄")).toBeInTheDocument();
    expect(screen.getByText("母系未記錄")).toBeInTheDocument();
    expect(screen.getAllByText("一般型 / 基因資訊未記錄").length).toBeGreaterThan(0);
    expect(screen.queryByText(/Unknown/i)).not.toBeInTheDocument();
  });

  test("offers an explicit path back to the animals list", () => {
    render(<AnimalDetailPage animal={fixtureAnimals[0]} />);

    expect(screen.getByRole("link", { name: "Back to Animals" })).toHaveAttribute("href", "/animals");
  });

  test("highlights the timeline panel when the timeline tab is selected", async () => {
    const user = userEvent.setup();
    render(<AnimalDetailPage animal={fixtureAnimals[0]} />);

    await user.click(screen.getByRole("tab", { name: "Timeline" }));

    expect(screen.getByRole("tab", { name: "Timeline" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel", { name: "Timeline" })).toHaveClass("detail-panel-highlight");
  });
});
