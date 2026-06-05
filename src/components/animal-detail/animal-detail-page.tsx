"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { ArrowLeft, Camera, ClipboardList, Share2 } from "lucide-react";
import { formatGeneticsSummary, formatLineageLabel } from "@/lib/reptiles/copy";
import {
  parseLogDraftsSnapshot,
  readLogDraftsSnapshot,
  subscribeToLogDrafts,
  type LogDraft,
} from "@/lib/reptiles/log-drafts";
import { recordTypes } from "@/lib/reptiles/record-types";
import type { Animal } from "@/lib/reptiles/types";
import { AnimalTabs } from "./animal-tabs";

export function AnimalDetailPage({ animal }: { animal: Animal }) {
  const [activeSection, setActiveSection] = useState("passport");
  const [highlightedSection, setHighlightedSection] = useState<string | null>(null);
  const highlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const draftSnapshot = useSyncExternalStore(subscribeToLogDrafts, readLogDraftsSnapshot, () => null);
  const timelineDrafts = useMemo(
    () =>
      parseLogDraftsSnapshot(draftSnapshot)
        .filter((draft) => draft.animalId === animal.id)
        .sort((a, b) => getDraftDate(b).localeCompare(getDraftDate(a))),
    [animal.id, draftSnapshot],
  );

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    };
  }, []);

  function handleSectionSelect(sectionId: string) {
    setActiveSection(sectionId);
    setHighlightedSection(sectionId);

    const target = document.getElementById(sectionId);
    target?.scrollIntoView?.({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", `#${sectionId}`);

    if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    highlightTimerRef.current = setTimeout(() => {
      setHighlightedSection((current) => (current === sectionId ? null : current));
    }, 1400);
  }

  return (
    <article className="space-y-5">
      <Link
        className="inline-flex min-h-11 items-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900"
        href="/animals"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to Animals
      </Link>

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

      <AnimalTabs activeSection={activeSection} onSelectSection={handleSectionSelect} />

      <section className="grid gap-3 md:grid-cols-2">
        <DetailPanel highlighted={highlightedSection === "passport"} id="passport" title="Passport">
          <InfoLine label="Location" value={animal.location ?? "位置未設定"} />
          <InfoLine label="Sire" value={formatLineageLabel("sire", animal.sireId)} />
          <InfoLine label="Dam" value={formatLineageLabel("dam", animal.damId)} />
          <InfoLine label="Clutch" value={formatLineageLabel("clutch", animal.clutchId)} />
        </DetailPanel>

        <DetailPanel highlighted={highlightedSection === "timeline"} id="timeline" title="Timeline">
          <TimelineContent animalId={animal.id} drafts={timelineDrafts} />
        </DetailPanel>

        <DetailPanel highlighted={highlightedSection === "genetics"} id="genetics" title="Genetics">
          <p className="text-sm leading-6 text-slate-600">{formatGeneticsSummary(animal)}</p>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            父母或 het 資訊未記錄時，系統會保留欄位但不推測血系。
          </p>
        </DetailPanel>

        <DetailPanel highlighted={highlightedSection === "breeding"} id="breeding" title="Breeding">
          <p className="text-sm leading-6 text-slate-600">
            未建立繁殖計畫。第一版先保留 pairing、clutch、offspring 的資料入口。
          </p>
        </DetailPanel>

        <DetailPanel highlighted={highlightedSection === "files"} id="files" title="Files" wide>
          <p className="text-sm leading-6 text-slate-600">
            尚未上傳文件。未來可以放來源證明、獸醫資料、親代照片與轉讓紀錄。
          </p>
        </DetailPanel>
      </section>
    </article>
  );
}

function TimelineContent({ animalId, drafts }: { animalId: string; drafts: LogDraft[] }) {
  return (
    <div className="space-y-4">
      {drafts.length > 0 ? (
        <ol className="space-y-3">
          {drafts.map((draft) => (
            <li className="rounded-md border border-slate-200 p-3" key={draft.id}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-950">
                  Draft · {getRecordTypeLabel(draft.recordType)}
                </p>
                <time className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                  {getDraftDate(draft)}
                </time>
              </div>
              <p className="mt-1 text-sm leading-6 text-slate-600">{formatDraftSummary(draft)}</p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm leading-6 text-slate-600">
          尚未建立時間軸事件。之後餵食、體重、蛻皮、照片和健康觀察都會在這裡串起來。
        </p>
      )}

      <Link
        className="inline-flex min-h-10 items-center rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900"
        href={`/log?animalId=${animalId}`}
      >
        Add another log
      </Link>
    </div>
  );
}

function getRecordTypeLabel(recordType: LogDraft["recordType"]): string {
  return recordTypes.find((type) => type.id === recordType)?.label ?? recordType;
}

function getDraftDate(draft: LogDraft): string {
  return draft.values[`${draft.recordType}-date`] || draft.createdAt.slice(0, 10);
}

function formatDraftSummary(draft: LogDraft): string {
  switch (draft.recordType) {
    case "weight": {
      const value = draft.values["weight-value"];
      const unit = draft.values["weight-unit"];
      return value ? `${value}${unit ? ` ${unit}` : ""}` : "體重草稿尚未填重量";
    }
    case "length": {
      const value = draft.values["length-value"];
      const unit = draft.values["length-unit"];
      return value ? `${value}${unit ? ` ${unit}` : ""}` : "體長草稿尚未填數值";
    }
    case "feeding":
      return [draft.values["feeding-food"], draft.values["feeding-amount"], draft.values["feeding-result"]]
        .filter(Boolean)
        .join(" · ") || "餵食草稿";
    case "waste":
      return [draft.values["waste-type"], draft.values["waste-condition"]].filter(Boolean).join(" · ") || "排泄草稿";
    case "shed":
      return draft.values["shed-complete"] || "蛻皮草稿";
    case "cleaning":
      return draft.values["cleaning-type"] || "清潔草稿";
    case "health":
      return draft.values["health-summary"] || draft.values["health-severity"] || "健康觀察草稿";
  }
}

function PassportPhoto({ animal }: { animal: Animal }) {
  if (animal.photoUrl) {
    return (
      <div
        aria-label={animal.name}
        className="h-64 w-full bg-cover bg-center md:h-80"
        role="img"
        style={{ backgroundImage: `url(${animal.photoUrl})` }}
      />
    );
  }

  return (
    <div className="flex h-64 w-full items-center justify-center bg-gradient-to-br from-stone-100 via-teal-50 to-sky-100 md:h-80">
      <span className="rounded-full bg-white/80 px-6 py-4 text-3xl font-semibold text-slate-500 shadow-sm">
        {animal.name.slice(0, 2)}
      </span>
    </div>
  );
}

function DetailPanel({
  children,
  highlighted = false,
  id,
  title,
  wide = false,
}: {
  children: ReactNode;
  highlighted?: boolean;
  id: string;
  title: string;
  wide?: boolean;
}) {
  return (
    <section
      aria-label={title}
      className={`scroll-mt-24 rounded-lg border border-slate-200 bg-white p-4 shadow-sm ${
        highlighted ? "detail-panel-highlight" : ""
      } ${wide ? "md:col-span-2" : ""}`}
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
