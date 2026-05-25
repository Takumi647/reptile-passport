import { QrCode, ShieldCheck, Share2 } from "lucide-react";
import { formatGeneticsSummary, formatSourceLabel } from "@/lib/reptiles/copy";
import type { Animal } from "@/lib/reptiles/types";

export function SharePreview({ animal }: { animal: Animal }) {
  return (
    <article className="space-y-5">
      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex aspect-[16/9] min-h-56 items-center justify-center bg-gradient-to-br from-stone-100 via-teal-50 to-sky-100">
          <span className="rounded-full bg-white/80 px-6 py-4 text-3xl font-semibold text-slate-500 shadow-sm">
            {animal.name.slice(0, 2)}
          </span>
        </div>
        <div className="space-y-3 p-5">
          <p className="text-sm font-medium text-teal-700">Shared passport</p>
          <div>
            <p className="text-sm font-medium text-slate-500">{animal.species}</p>
            <h1 className="mt-1 text-3xl font-semibold text-slate-950">{animal.name}</h1>
          </div>
          <p className="leading-7 text-slate-700">{formatGeneticsSummary(animal)}</p>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-[minmax(0,1fr)_280px]">
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-950">
            <ShieldCheck aria-hidden="true" className="size-5 text-teal-700" />
            公開護照摘要
          </h2>
          <div className="mt-4 grid gap-3 text-sm text-slate-700">
            <InfoLine label="Species" value={animal.species} />
            <InfoLine label="Genetics" value={formatGeneticsSummary(animal)} />
            <InfoLine label="Source" value={formatSourceLabel(null)} />
            <InfoLine label="Share scope" value="基本資料、公開照片、使用者選定紀錄" />
          </div>
        </div>

        <aside className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex size-24 items-center justify-center rounded-md bg-slate-100">
            <QrCode aria-hidden="true" className="size-10 text-slate-500" />
          </div>
          <h2 className="mt-4 flex items-center gap-2 font-semibold text-slate-950">
            <Share2 aria-hidden="true" className="size-5 text-teal-700" />
            Share link
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            第一版以可撤銷的分享連結為主；完整轉移流程會在未來版本接上。
          </p>
        </aside>
      </section>
    </article>
  );
}

function InfoLine({ label, value }: { label: string; value: string }) {
  return (
    <p className="flex flex-wrap justify-between gap-2 border-b border-slate-100 pb-2">
      <span className="font-medium text-slate-500">{label}</span>
      <span className="text-right text-slate-800">{value}</span>
    </p>
  );
}
