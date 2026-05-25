import { fixtureAnimals } from "./fixtures";
import type { Animal } from "./types";

export type ReptileRepository = {
  listAnimals(): Promise<Animal[]>;
  getAnimal(id: string): Promise<Animal | null>;
};

export const fixtureRepository: ReptileRepository = {
  async listAnimals() {
    return fixtureAnimals;
  },
  async getAnimal(id: string) {
    return fixtureAnimals.find((animal) => animal.id === id) ?? null;
  },
};
