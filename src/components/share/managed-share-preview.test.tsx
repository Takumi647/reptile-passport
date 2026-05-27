import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, test } from "vitest";
import { ANIMALS_STORAGE_KEY } from "@/lib/reptiles/animal-storage";
import { fixtureAnimals } from "@/lib/reptiles/fixtures";
import { ManagedSharePreview } from "./managed-share-preview";

describe("ManagedSharePreview", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("uses locally edited animal profiles for share pages", async () => {
    localStorage.setItem(
      ANIMALS_STORAGE_KEY,
      JSON.stringify([{ ...fixtureAnimals[0], name: "Momo" }]),
    );

    render(
      <ManagedSharePreview
        initialAnimal={fixtureAnimals[0]}
        initialAnimals={fixtureAnimals}
        shareId="mochi"
      />,
    );

    expect(await screen.findByRole("heading", { name: "Momo" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Mochi" })).not.toBeInTheDocument();
  });
});
