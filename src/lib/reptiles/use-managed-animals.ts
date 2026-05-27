"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  parseAnimalsStorageSnapshot,
  readAnimalsStorageSnapshot,
  subscribeToStoredAnimals,
} from "./animal-storage";
import type { Animal } from "./types";

export function useManagedAnimals(initialAnimals: Animal[]): {
  animals: Animal[];
  hasLocalStore: boolean;
} {
  const animalsSnapshot = useSyncExternalStore(
    subscribeToStoredAnimals,
    readAnimalsStorageSnapshot,
    () => null,
  );
  const animals = useMemo(
    () => parseAnimalsStorageSnapshot(animalsSnapshot, initialAnimals),
    [animalsSnapshot, initialAnimals],
  );

  return {
    animals,
    hasLocalStore: animalsSnapshot !== null,
  };
}
