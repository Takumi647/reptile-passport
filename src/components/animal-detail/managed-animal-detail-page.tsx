"use client";

import Link from "next/link";
import { writeStoredAnimals } from "@/lib/reptiles/animal-storage";
import { useManagedAnimals } from "@/lib/reptiles/use-managed-animals";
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
  const { animals, hasLocalStore } = useManagedAnimals(initialAnimals);
  const animal = hasLocalStore
    ? animals.find((candidate) => candidate.id === animalId) ?? null
    : initialAnimal;

  function updateAnimal(updatedAnimal: Animal) {
    const hasExisting = animals.some((candidate) => candidate.id === updatedAnimal.id);
    writeStoredAnimals(
      hasExisting
        ? animals.map((candidate) => (candidate.id === updatedAnimal.id ? updatedAnimal : candidate))
        : [...animals, updatedAnimal],
    );
  }

  if (!animal && hasLocalStore) {
    return (
      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-950">找不到個體資料</h1>
        <p className="mt-2 max-w-2xl leading-7 text-slate-600">
          這筆本機個體資料可能已被刪除，或只存在於另一個瀏覽器儲存空間。
        </p>
        <Link
          className="mt-5 inline-flex min-h-11 items-center rounded-md bg-slate-950 px-4 text-sm font-medium text-white"
          href="/animals"
        >
          回到個體
        </Link>
      </section>
    );
  }

  if (!animal) {
    return (
      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-950">載入個體資料</h1>
      </section>
    );
  }

  return <AnimalDetailPage animal={animal} animals={animals} onUpdateAnimal={updateAnimal} />;
}
