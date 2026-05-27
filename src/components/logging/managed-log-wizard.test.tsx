import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, test } from "vitest";
import { ANIMALS_STORAGE_KEY } from "@/lib/reptiles/animal-storage";
import { fixtureAnimals } from "@/lib/reptiles/fixtures";
import { ManagedLogWizard } from "./managed-log-wizard";

describe("ManagedLogWizard", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("uses locally edited animal profiles instead of fixture names", async () => {
    localStorage.setItem(
      ANIMALS_STORAGE_KEY,
      JSON.stringify([{ ...fixtureAnimals[0], name: "Momo" }]),
    );

    render(<ManagedLogWizard initialAnimals={fixtureAnimals} preselectedAnimalId="mochi" />);

    expect(await screen.findByRole("button", { name: "Momo" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByRole("button", { name: "Mochi" })).not.toBeInTheDocument();
  });
});
