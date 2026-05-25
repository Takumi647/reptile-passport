import Link from "next/link";
import { ClipboardList, ExternalLink } from "lucide-react";
import { formatGeneticsSummary } from "@/lib/reptiles/copy";
import type { Animal } from "@/lib/reptiles/types";

const statusLabels: Record<Animal["status"], string> = {
  active: "Active",
  watch: "Watch",
  shedding: "Shedding",
  retired: "Retired",
  deceased: "Archived",
};

export function AnimalCard({ animal }: { animal: Animal }) {
  return (
    <article className="min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <Link
        aria-label={`Open ${animal.name}`}
        className="block focus:outline-none focus:ring-2 focus:ring-slate-900"
        href={`/animals/${animal.id}`}
      >
        <AnimalPhoto animal={animal} />
        <div className="space-y-2 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">{animal.name}</h2>
              <p className="text-sm text-slate-600">{animal.species}</p>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800">
              {statusLabels[animal.status]}
            </span>
          </div>
          <p className="text-sm leading-6 text-slate-700">{formatGeneticsSummary(animal)}</p>
        </div>
      </Link>
      <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-4 py-3">
        <Link
          aria-label={`Log for ${animal.name}`}
          className="inline-flex min-h-10 items-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900"
          href={`/log?animalId=${animal.id}`}
        >
          <ClipboardList aria-hidden="true" className="size-4" />
          + Log
        </Link>
        <ExternalLink aria-hidden="true" className="size-4 text-slate-400" />
      </div>
    </article>
  );
}

function AnimalPhoto({ animal }: { animal: Animal }) {
  if (animal.photoUrl) {
    return (
      <div
        aria-label={animal.name}
        className="aspect-[16/9] w-full bg-cover bg-center"
        role="img"
        style={{ backgroundImage: `url(${animal.photoUrl})` }}
      />
    );
  }

  return (
    <div className="flex aspect-[16/9] w-full items-center justify-center bg-gradient-to-br from-stone-100 via-teal-50 to-sky-100">
      <span className="rounded-full bg-white/80 px-4 py-3 text-xl font-semibold text-slate-500 shadow-sm">
        {animal.name.slice(0, 2)}
      </span>
    </div>
  );
}
