import Link from "next/link";
import { ClipboardList, NotebookTabs, ShieldCheck, Sparkles } from "lucide-react";
import { formatGeneticsSummary } from "@/lib/reptiles/copy";
import type { Animal } from "@/lib/reptiles/types";

export function SingleAnimalHome({ animal }: { animal: Animal }) {
  return (
    <section className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex aspect-[16/10] min-h-64 items-center justify-center bg-gradient-to-br from-stone-100 via-teal-50 to-sky-100">
          {animal.photoUrl ? (
            <div
              aria-label={animal.name}
              className="h-full w-full bg-cover bg-center"
              role="img"
              style={{ backgroundImage: `url(${animal.photoUrl})` }}
            />
          ) : (
            <span className="rounded-full bg-white/80 px-6 py-4 text-3xl font-semibold text-slate-500 shadow-sm">
              {animal.name.slice(0, 2)}
            </span>
          )}
        </div>
        <div className="space-y-4 p-5">
          <div>
            <p className="text-sm font-medium text-teal-700">{animal.species}</p>
            <h1 className="mt-1 text-3xl font-semibold text-slate-950">{animal.name}</h1>
            <p className="mt-2 leading-7 text-slate-700">{formatGeneticsSummary(animal)}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              className="inline-flex min-h-11 items-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-medium text-white transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900"
              href={`/log?animalId=${animal.id}`}
            >
              <ClipboardList aria-hidden="true" className="size-4" />
              + Log
            </Link>
            <Link
              className="inline-flex min-h-11 items-center gap-2 rounded-md border border-slate-300 px-4 text-sm font-medium text-slate-900 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900"
              href={`/animals/${animal.id}`}
            >
              <NotebookTabs aria-hidden="true" className="size-4" />
              View Passport
            </Link>
          </div>
        </div>
      </div>

      <aside className="grid content-start gap-3">
        <CareTile icon={ShieldCheck} label="Care focus" value="No urgent alerts" />
        <CareTile label="Last feeding" value="尚未建立餵食紀錄" />
        <CareTile label="Weight trend" value="等待第一次量測" />
        <CareTile icon={Sparkles} label="Shed notes" value="沒有待處理蛻皮紀錄" />
      </aside>
    </section>
  );
}

function CareTile({
  icon: Icon,
  label,
  value,
}: {
  icon?: typeof ShieldCheck;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start gap-3">
        {Icon ? (
          <Icon aria-hidden="true" className="mt-0.5 size-5 text-teal-700" />
        ) : null}
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-1 text-base font-semibold text-slate-950">{value}</p>
        </div>
      </div>
    </div>
  );
}
