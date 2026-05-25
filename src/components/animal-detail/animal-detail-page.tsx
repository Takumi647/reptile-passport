import Link from "next/link";
import type { ReactNode } from "react";
import { Camera, ClipboardList, Share2 } from "lucide-react";
import { formatGeneticsSummary, formatLineageLabel } from "@/lib/reptiles/copy";
import type { Animal } from "@/lib/reptiles/types";
import { AnimalTabs } from "./animal-tabs";

export function AnimalDetailPage({ animal }: { animal: Animal }) {
  return (
    <article className="space-y-5">
      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <PassportPhoto animal={animal} />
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
            <button
              className="inline-flex min-h-11 items-center gap-2 rounded-md border border-slate-300 px-4 text-sm font-medium text-slate-900 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900"
              type="button"
            >
              <Camera aria-hidden="true" className="size-4" />
              Photos
            </button>
            <Link
              className="inline-flex min-h-11 items-center gap-2 rounded-md border border-slate-300 px-4 text-sm font-medium text-slate-900 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900"
              href={`/share/${animal.id}`}
            >
              <Share2 aria-hidden="true" className="size-4" />
              Share
            </Link>
          </div>
        </div>
      </section>

      <AnimalTabs />

      <section className="grid gap-3 md:grid-cols-2">
        <DetailPanel id="passport" title="Passport">
          <InfoLine label="Location" value={animal.location ?? "位置未設定"} />
          <InfoLine label="Sire" value={formatLineageLabel("sire", animal.sireId)} />
          <InfoLine label="Dam" value={formatLineageLabel("dam", animal.damId)} />
          <InfoLine label="Clutch" value={formatLineageLabel("clutch", animal.clutchId)} />
        </DetailPanel>

        <DetailPanel id="timeline" title="Timeline">
          <p className="text-sm leading-6 text-slate-600">
            尚未建立時間軸事件。之後餵食、體重、蛻皮、照片和健康觀察都會在這裡串起來。
          </p>
        </DetailPanel>

        <DetailPanel id="genetics" title="Genetics">
          <p className="text-sm leading-6 text-slate-600">{formatGeneticsSummary(animal)}</p>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            父母或 het 資訊未記錄時，系統會保留欄位但不推測血系。
          </p>
        </DetailPanel>

        <DetailPanel id="breeding" title="Breeding">
          <p className="text-sm leading-6 text-slate-600">
            未建立繁殖計畫。第一版先保留 pairing、clutch、offspring 的資料入口。
          </p>
        </DetailPanel>

        <DetailPanel id="files" title="Files" wide>
          <p className="text-sm leading-6 text-slate-600">
            尚未上傳文件。未來可以放來源證明、獸醫資料、親代照片與轉讓紀錄。
          </p>
        </DetailPanel>
      </section>
    </article>
  );
}

function PassportPhoto({ animal }: { animal: Animal }) {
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
    <div className="flex aspect-[16/9] min-h-64 w-full items-center justify-center bg-gradient-to-br from-stone-100 via-teal-50 to-sky-100">
      <span className="rounded-full bg-white/80 px-6 py-4 text-3xl font-semibold text-slate-500 shadow-sm">
        {animal.name.slice(0, 2)}
      </span>
    </div>
  );
}

function DetailPanel({
  children,
  id,
  title,
  wide = false,
}: {
  children: ReactNode;
  id: string;
  title: string;
  wide?: boolean;
}) {
  return (
    <section
      className={`rounded-lg border border-slate-200 bg-white p-4 shadow-sm ${wide ? "md:col-span-2" : ""}`}
      id={id}
      role="tabpanel"
    >
      <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
      <div className="mt-3 space-y-2">{children}</div>
    </section>
  );
}

function InfoLine({ label, value }: { label: string; value: string }) {
  return (
    <p className="flex flex-wrap justify-between gap-2 border-b border-slate-100 pb-2 text-sm">
      <span className="font-medium text-slate-500">{label}</span>
      <span className="text-slate-800">{value}</span>
    </p>
  );
}
