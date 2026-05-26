"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import {
  parseAnimalsStorageSnapshot,
  readAnimalsStorageSnapshot,
  subscribeToStoredAnimals,
} from "@/lib/reptiles/animal-storage";
import type { Animal } from "@/lib/reptiles/types";
import { AnimalDetailPage } from "./animal-detail-page";

export function ManagedAnimalDetailPage({
  animalId,
  initialAnimal,
  initialAnimals,
}: {
  animalId: string;
  initialAnimal: Animal | null;
  initialAnimals: Animal[];
}) {
  const animalsSnapshot = useSyncExternalStore(
    subscribeToStoredAnimals,
    readAnimalsStorageSnapshot,
    () => null,
  );
  const localAnimals = useMemo(
    () => parseAnimalsStorageSnapshot(animalsSnapshot, initialAnimals),
    [animalsSnapshot, initialAnimals],
  );
  const localStoreExists = animalsSnapshot !== null;
  const animal = localStoreExists
    ? localAnimals.find((candidate) => candidate.id === animalId) ?? null
    : initialAnimal;

  if (!animal && localStoreExists) {
    return (
      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-950">Profile not found</h1>
        <p className="mt-2 max-w-2xl leading-7 text-slate-600">
          This local profile may have been deleted, or it may only exist in another browser storage.
        </p>
        <Link
          className="mt-5 inline-flex min-h-11 items-center rounded-md bg-slate-950 px-4 text-sm font-medium text-white"
          href="/animals"
        >
          Back to Animals
        </Link>
      </section>
    );
  }

  if (!animal) {
    return (
      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-950">Loading profile</h1>
      </section>
    );
  }

  return <AnimalDetailPage animal={animal} />;
}
