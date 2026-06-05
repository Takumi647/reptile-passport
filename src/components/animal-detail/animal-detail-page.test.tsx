import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test } from "vitest";
import { fixtureAnimals } from "@/lib/reptiles/fixtures";
import { LOG_DRAFTS_STORAGE_KEY } from "@/lib/reptiles/log-drafts";
import { AnimalDetailPage } from "./animal-detail-page";

describe("AnimalDetailPage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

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

  test("shows saved log drafts in the timeline with a next-record entry point", () => {
    localStorage.setItem(
      LOG_DRAFTS_STORAGE_KEY,
      JSON.stringify([
        {
          animalId: "mochi",
          createdAt: "2026-06-05T05:00:00.000Z",
          id: "draft-1",
          recordType: "weight",
          values: {
            "weight-date": "2026-04-13",
            "weight-unit": "g",
            "weight-value": "125",
          },
        },
        {
          animalId: "nori",
          createdAt: "2026-06-05T05:10:00.000Z",
          id: "draft-2",
          recordType: "shed",
          values: {
            "shed-date": "2026-04-14",
          },
        },
      ]),
    );

    render(<AnimalDetailPage animal={fixtureAnimals[0]} />);

    const timeline = screen.getByRole("tabpanel", { name: "Timeline" });
    expect(timeline).toHaveTextContent("2026-04-13");
    expect(timeline).toHaveTextContent("Draft · 體重");
    expect(timeline).toHaveTextContent("125 g");
    expect(timeline).not.toHaveTextContent("2026-04-14");
    expect(within(timeline).getByRole("link", { name: "Add another log" })).toHaveAttribute(
      "href",
      "/log?animalId=mochi",
    );
  });
});
