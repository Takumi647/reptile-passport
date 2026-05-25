import { describe, expect, test } from "vitest";
import { fixtureRepository } from "./repository";

describe("fixtureRepository", () => {
  test("returns animals and can find one animal by id", async () => {
    const animals = await fixtureRepository.listAnimals();
    expect(animals.length).toBeGreaterThan(0);

    const animal = await fixtureRepository.getAnimal(animals[0].id);
    expect(animal?.id).toBe(animals[0].id);
  });
});
