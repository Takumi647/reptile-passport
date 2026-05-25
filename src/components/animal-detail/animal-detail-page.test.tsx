import { render, screen } from "@testing-library/react";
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
});
