"use client";

import Link from "next/link";
import { useManagedAnimals } from "@/lib/reptiles/use-managed-animals";
import type { Animal } from "@/lib/reptiles/types";
import { SharePreview } from "./share-preview";

export function ManagedSharePreview({
  initialAnimal,
  initialAnimals,
  shareId,
}: {
  initialAnimal: Animal | null;
  initialAnimals: Animal[];
  shareId: string;
}) {
  const { animals, hasLocalStore } = useManagedAnimals(initialAnimals);
  const animal = hasLocalStore
    ? animals.find((candidate) => candidate.id === shareId) ?? null
    : initialAnimal;

  if (!animal) {
    return (
      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-950">Share profile not found</h1>
        <p className="mt-2 max-w-2xl leading-7 text-slate-600">
          This shared profile may have been deleted from local storage or may not exist in this browser.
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

  return <SharePreview animal={animal} />;
}
