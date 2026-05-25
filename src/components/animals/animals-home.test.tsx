import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import type { Animal } from "@/lib/reptiles/types";
import { AnimalsHome } from "./animals-home";

const baseAnimal: Animal = {
  id: "mochi",
  name: "Mochi",
  species: "Ball Python",
  morph: "Normal",
  sex: "unknown",
  status: "active",
  photoUrl: null,
  acquiredDate: null,
  hatchDate: null,
  location: null,
  sireId: null,
  damId: null,
  clutchId: null,
  genes: [],
};

function buildAnimal(overrides: Partial<Animal> = {}): Animal {
  return {
    ...baseAnimal,
    ...overrides,
  };
}

describe("AnimalsHome", () => {
  test("renders one-animal mode as a passport home", () => {
    render(<AnimalsHome animals={[baseAnimal]} />);

    expect(screen.getByRole("heading", { name: "Mochi" })).toBeInTheDocument();
    expect(screen.getByText("一般型 / 基因資訊未記錄")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View Passport" })).toHaveAttribute("href", "/animals/mochi");
    expect(screen.queryByText(/Unknown/i)).not.toBeInTheDocument();
  });

  test("renders two or three animals as a comfortable overview", () => {
    render(
      <AnimalsHome
        animals={[
          baseAnimal,
          buildAnimal({ id: "nori", name: "Nori", species: "Corn Snake", status: "shedding" }),
        ]}
      />,
    );

    expect(screen.getByText("2 reptiles")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open Mochi" })).toHaveAttribute("href", "/animals/mochi");
    expect(screen.getByRole("link", { name: "Log for Nori" })).toHaveAttribute("href", "/log?animalId=nori");
  });

  test("renders collection cards with a single quick log action per animal", () => {
    const animals = Array.from({ length: 4 }, (_, index) =>
      buildAnimal({
        id: `animal-${index}`,
        name: `Animal ${index}`,
      }),
    );

    render(<AnimalsHome animals={animals} />);

    expect(screen.getByText("4 reptiles")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /Open Animal/ })).toHaveLength(4);
    expect(screen.getAllByRole("link", { name: /Log for Animal/ })).toHaveLength(4);
  });
});
