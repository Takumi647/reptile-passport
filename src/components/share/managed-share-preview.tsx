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
        <h1 className="text-2xl font-semibold text-slate-950">找不到分享個體</h1>
        <p className="mt-2 max-w-2xl leading-7 text-slate-600">
          這筆分享個體可能已從本機資料刪除，或不存在於目前瀏覽器。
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

  return <SharePreview animal={animal} />;
}
