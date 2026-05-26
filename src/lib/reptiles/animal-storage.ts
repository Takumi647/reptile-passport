import type { Animal } from "./types";

export const ANIMALS_STORAGE_KEY = "reptile-passport:animals:v1";
const ANIMALS_STORAGE_EVENT = "reptile-passport:animals-changed";

export function readStoredAnimals(fallbackAnimals: Animal[]): Animal[] {
  if (typeof window === "undefined") return fallbackAnimals;

  const raw = window.localStorage.getItem(ANIMALS_STORAGE_KEY);
  if (!raw) return fallbackAnimals;

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Animal[]) : fallbackAnimals;
  } catch {
    return fallbackAnimals;
  }
}

export function writeStoredAnimals(animals: Animal[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ANIMALS_STORAGE_KEY, JSON.stringify(animals));
  window.dispatchEvent(new Event(ANIMALS_STORAGE_EVENT));
}

export function readAnimalsStorageSnapshot(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ANIMALS_STORAGE_KEY);
}

export function parseAnimalsStorageSnapshot(raw: string | null, fallbackAnimals: Animal[]): Animal[] {
  if (!raw) return fallbackAnimals;

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Animal[]) : fallbackAnimals;
  } catch {
    return fallbackAnimals;
  }
}

export function subscribeToStoredAnimals(listener: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;

  const handleStorage = (event: StorageEvent) => {
    if (event.key === ANIMALS_STORAGE_KEY) listener();
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(ANIMALS_STORAGE_EVENT, listener);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(ANIMALS_STORAGE_EVENT, listener);
  };
}
