"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { CalendarDays, CheckCircle2, ClipboardList, StickyNote } from "lucide-react";
import { recordTypes } from "@/lib/reptiles/record-types";
import type { Animal, RecordTypeId } from "@/lib/reptiles/types";

export function LogWizard({
  animals,
  preselectedAnimalId,
}: {
  animals: Animal[];
  preselectedAnimalId?: string;
}) {
  const [animalId, setAnimalId] = useState(preselectedAnimalId ?? "");
  const [recordType, setRecordType] = useState<RecordTypeId | "">("");

  const selectedAnimal = useMemo(
    () => animals.find((animal) => animal.id === animalId) ?? null,
    [animalId, animals],
  );
  const selectedRecordType = recordTypes.find((type) => type.id === recordType) ?? null;

  return (
    <section className="space-y-5">
      <div>
        <p className="text-sm font-medium text-teal-700">Quick record</p>
        <h1 className="text-2xl font-semibold text-slate-950">Log</h1>
        <p className="mt-1 max-w-2xl leading-7 text-slate-600">
          選擇個體與紀錄類型，先把照護事件快速留下來；詳細欄位會依類型逐步補齊。
        </p>
      </div>

      <WizardPanel icon={ClipboardList} title="Animal">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {animals.map((animal) => (
            <button
              aria-label={animal.name}
              aria-pressed={animalId === animal.id}
              className={
                animalId === animal.id
                  ? "min-h-12 rounded-md bg-slate-950 px-4 text-left text-sm font-medium text-white"
                  : "min-h-12 rounded-md border border-slate-300 bg-white px-4 text-left text-sm font-medium text-slate-900 transition hover:bg-slate-100"
              }
              key={animal.id}
              onClick={() => setAnimalId(animal.id)}
              type="button"
            >
              <span className="block">{animal.name}</span>
              <span className={animalId === animal.id ? "text-xs text-slate-300" : "text-xs text-slate-500"}>
                {animal.species}
              </span>
            </button>
          ))}
        </div>
      </WizardPanel>

      <WizardPanel icon={CalendarDays} title="Record type">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {recordTypes.map((type) => (
            <button
              aria-label={type.label}
              aria-pressed={recordType === type.id}
              className={
                recordType === type.id
                  ? "min-h-20 rounded-md bg-teal-900 px-4 py-3 text-left text-sm font-medium text-white"
                  : "min-h-20 rounded-md border border-slate-300 bg-white px-4 py-3 text-left text-sm font-medium text-slate-900 transition hover:bg-slate-100"
              }
              key={type.id}
              onClick={() => setRecordType(type.id)}
              type="button"
            >
              <span className="block">{type.label}</span>
              <span className={recordType === type.id ? "text-xs text-teal-100" : "text-xs text-slate-500"}>
                {type.description}
              </span>
            </button>
          ))}
        </div>
      </WizardPanel>

      <WizardPanel icon={StickyNote} title="Details">
        <label className="block text-sm font-medium text-slate-700" htmlFor="log-notes">
          Notes
        </label>
        <textarea
          className="mt-2 min-h-32 w-full rounded-md border border-slate-300 bg-white p-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-slate-900"
          id="log-notes"
          placeholder="補充餌料、重量、照片備註或觀察狀況"
        />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md bg-slate-100 p-3 text-sm text-slate-700">
          <span>
            {selectedAnimal?.name ?? "尚未選擇個體"} · {selectedRecordType?.label ?? "尚未選擇紀錄類型"}
          </span>
          <button
            className="inline-flex min-h-10 items-center gap-2 rounded-md bg-slate-950 px-4 font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-300"
            disabled={!animalId || !recordType}
            type="button"
          >
            <CheckCircle2 aria-hidden="true" className="size-4" />
            Save draft
          </button>
        </div>
      </WizardPanel>
    </section>
  );
}

function WizardPanel({
  children,
  icon: Icon,
  title,
}: {
  children: ReactNode;
  icon: typeof ClipboardList;
  title: string;
}) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-950">
        <Icon aria-hidden="true" className="size-5 text-teal-700" />
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}
