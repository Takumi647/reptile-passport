import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, test } from "vitest";
import { ANIMALS_STORAGE_KEY } from "@/lib/reptiles/animal-storage";
import { fixtureAnimals } from "@/lib/reptiles/fixtures";
import { ManagedAnimalDetailPage } from "./managed-animal-detail-page";

describe("ManagedAnimalDetailPage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("uses the locally edited profile when it exists", async () => {
    localStorage.setItem(
      ANIMALS_STORAGE_KEY,
      JSON.stringify([{ ...fixtureAnimals[0], name: "Momo" }]),
    );

    render(
      <ManagedAnimalDetailPage
        animalId="mochi"
        initialAnimal={fixtureAnimals[0]}
        initialAnimals={fixtureAnimals}
      />,
    );

    expect(await screen.findByRole("heading", { name: "Momo" })).toBeInTheDocument();
  });

  test("shows a local missing state instead of server 404 for deleted or unknown local profiles", async () => {
    localStorage.setItem(ANIMALS_STORAGE_KEY, "[]");

    render(
      <ManagedAnimalDetailPage
        animalId="mochi"
        initialAnimal={fixtureAnimals[0]}
        initialAnimals={fixtureAnimals}
      />,
    );

    expect(await screen.findByRole("heading", { name: "Profile not found" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to Animals" })).toHaveAttribute("href", "/animals");
  });
});
