import Link from "next/link";
import { Plus } from "lucide-react";
import { getAnimalsHomeMode } from "@/lib/reptiles/home-mode";
import type { Animal } from "@/lib/reptiles/types";
import { AnimalCard } from "./animal-card";
import { SingleAnimalHome } from "./single-animal-home";

export function AnimalsHome({ animals }: { animals: Animal[] }) {
  const mode = getAnimalsHomeMode(animals.length);

  if (animals.length === 0) {
    return (
      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-950">先建立第一隻爬寵護照</h1>
        <p className="mt-2 max-w-2xl leading-7 text-slate-600">
          加入基本資料後，就可以開始記錄餵食、體重、蛻皮、健康觀察與照片。
        </p>
        <Link
          className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-medium text-white"
          href="/animals/new"
        >
          <Plus aria-hidden="true" className="size-4" />
          Add animal
        </Link>
      </section>
    );
  }

  if (mode === "single") {
    return <SingleAnimalHome animal={animals[0]} />;
  }

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-teal-700">
            {mode === "comfort" ? "Comfort overview" : "Collection overview"}
          </p>
          <h1 className="text-2xl font-semibold text-slate-950">Animals</h1>
          <p className="mt-1 text-sm text-slate-600">{animals.length} reptiles</p>
        </div>
        <Link
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-medium text-white transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 sm:w-auto"
          href="/animals/new"
        >
          <Plus aria-hidden="true" className="size-4" />
          Add
        </Link>
      </div>
      <div
        className={
          mode === "comfort"
            ? "grid gap-4 md:grid-cols-2"
            : "grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        }
      >
        {animals.map((animal) => (
          <AnimalCard animal={animal} key={animal.id} />
        ))}
      </div>
    </section>
  );
}
