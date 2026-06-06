import { render, screen } from "@testing-library/react";
import { beforeEach } from "vitest";
import { describe, expect, test } from "vitest";
import { ANIMALS_STORAGE_KEY } from "@/lib/reptiles/animal-storage";
import { fixtureAnimals } from "@/lib/reptiles/fixtures";
import { CalendarView } from "./calendar-view";

describe("CalendarView", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("defaults to Care and exposes Logs and Breeding filters", () => {
    render(<CalendarView />);

    expect(screen.getByRole("button", { name: "照護" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "紀錄" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "繁殖" })).toBeInTheDocument();
  });

  test("uses locally edited animal profiles in care events", async () => {
    localStorage.setItem(
      ANIMALS_STORAGE_KEY,
      JSON.stringify([{ ...fixtureAnimals[0], name: "Momo", status: "active" }]),
    );

    render(<CalendarView initialAnimals={fixtureAnimals} />);

    expect(await screen.findByText("Momo 餵食確認")).toBeInTheDocument();
    expect(screen.queryByText("Mochi 餵食確認")).not.toBeInTheDocument();
  });
});
