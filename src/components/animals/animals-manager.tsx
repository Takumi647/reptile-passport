"use client";

import { ChangeEvent, FormEvent, useMemo, useState } from "react";
import { Download, FileUp, Pencil, Plus, Trash2, Upload } from "lucide-react";
import {
  animalImportTemplate,
  mergeImportedAnimals,
  parseAnimalsCsv,
} from "@/lib/reptiles/animal-import";
import { writeStoredAnimals } from "@/lib/reptiles/animal-storage";
import { readFileAsDataUrl } from "@/lib/reptiles/photo-files";
import { useManagedAnimals } from "@/lib/reptiles/use-managed-animals";
import type { Animal, AnimalStatus, Sex } from "@/lib/reptiles/types";
import { AnimalsHome } from "./animals-home";

type AnimalDraft = Pick<
  Animal,
  | "id"
  | "name"
  | "species"
  | "morph"
  | "sex"
  | "status"
  | "location"
  | "acquiredDate"
  | "hatchDate"
  | "photoUrl"
>;

const statusOptions: Array<[AnimalStatus, string]> = [
  ["active", "照護中"],
  ["watch", "觀察中"],
  ["shedding", "蛻皮中"],
  ["retired", "退役"],
  ["deceased", "已封存"],
];
const sexOptions: Array<[Sex, string]> = [
  ["unknown", "未確認"],
  ["female", "母"],
  ["male", "公"],
];

export function AnimalsManager({ initialAnimals }: { initialAnimals: Animal[] }) {
  const { animals } = useManagedAnimals(initialAnimals);
  const [draft, setDraft] = useState<AnimalDraft | null>(null);
  const [csvInput, setCsvInput] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const templateHref = useMemo(
    () => `data:text/csv;charset=utf-8,${encodeURIComponent(animalImportTemplate())}`,
    [],
  );

  function replaceAnimals(nextAnimals: Animal[]) {
    writeStoredAnimals(nextAnimals);
  }

  function startEdit(animal: Animal) {
    setDraft({
      id: animal.id,
      name: animal.name,
      species: animal.species,
      morph: animal.morph,
      sex: animal.sex,
      status: animal.status,
      photoUrl: animal.photoUrl,
      location: animal.location,
      acquiredDate: animal.acquiredDate,
      hatchDate: animal.hatchDate,
    });
    setMessage(null);
  }

  function startCreate() {
    setDraft({
      id: "",
      name: "",
      species: "",
      morph: null,
      sex: "unknown",
      status: "active",
      photoUrl: null,
      location: null,
      acquiredDate: null,
      hatchDate: null,
    });
    setMessage(null);
  }

  function saveDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;

    const name = draft.name.trim();
    const species = draft.species.trim();
    if (!name || !species) {
      setMessage("名稱和物種為必填");
      return;
    }

    const existingAnimal = animals.find((animal) => animal.id === draft.id);
    const nextAnimal: Animal = {
      ...(existingAnimal ?? {
        sireId: null,
        damId: null,
        clutchId: null,
        genes: [],
        lineageGeneNotes: { dam: [], sire: [] },
        breedingEvents: [],
        attachments: [],
      }),
      id: draft.id || uniqueProfileId(name, animals),
      name,
      species,
      morph: nullableDraftValue(draft.morph),
      sex: draft.sex,
      status: draft.status,
      photoUrl: draft.photoUrl,
      acquiredDate: nullableDraftValue(draft.acquiredDate),
      hatchDate: nullableDraftValue(draft.hatchDate),
      location: nullableDraftValue(draft.location),
    };
    const existing = animals.some((animal) => animal.id === draft.id);
    replaceAnimals(
      existing
        ? animals.map((animal) => (animal.id === draft.id ? { ...animal, ...nextAnimal } : animal))
        : [...animals, nextAnimal],
    );
    setDraft(null);
    setMessage("個體資料已儲存");
  }

  function deleteAnimal(animal: Animal) {
    if (!window.confirm(`刪除 ${animal.name}? 目前只會移除本機個體資料。`)) return;
    replaceAnimals(animals.filter((candidate) => candidate.id !== animal.id));
    setMessage(`${animal.name} 已刪除`);
    if (draft?.id === animal.id) setDraft(null);
  }

  function importCsv(text = csvInput) {
    const result = parseAnimalsCsv(text);
    if (result.errors.length > 0) {
      setMessage(result.errors.map((error) => `第 ${error.row} 列：${error.message}`).join("; "));
      return;
    }
    if (result.animals.length === 0) {
      setMessage("CSV 裡沒有可匯入的個體資料");
      return;
    }

    replaceAnimals(mergeImportedAnimals(animals, result.animals));
    setCsvInput("");
    setMessage(`已匯入 ${result.animals.length} 筆個體資料`);
  }

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    const text = await file.text();
    setCsvInput(text);
    importCsv(text);
    event.currentTarget.value = "";
  }

  async function importPhoto(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file || !draft) return;
    const photoUrl = await readFileAsDataUrl(file);
    setDraft({ ...draft, photoUrl });
    setMessage("照片已選擇");
    input.value = "";
  }

  return (
    <div className="space-y-5">
      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-teal-700">本機個體資料</p>
            <h1 className="text-xl font-semibold text-slate-950">個體資料管理</h1>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              編輯名稱、刪除本機個體，或匯入 Excel 另存的 CSV 範本。
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              className="inline-flex min-h-10 items-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white transition hover:bg-slate-800"
              onClick={startCreate}
              type="button"
            >
              <Plus aria-hidden="true" className="size-4" />
              新增個體
            </button>
            <a
              className="inline-flex min-h-10 items-center gap-2 rounded-md border border-slate-300 px-3 text-sm font-medium text-slate-900 transition hover:bg-slate-100"
              download="reptile-passport-import-template.csv"
              href={templateHref}
            >
              <Download aria-hidden="true" className="size-4" />
              下載 CSV 範本
            </a>
          </div>
        </div>

        <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.8fr)]">
          <div className="space-y-2">
            {animals.length > 0 ? (
              animals.map((animal) => (
                <div
                  className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 px-3 py-2"
                  key={animal.id}
                >
                  <div>
                    <p className="font-medium text-slate-950">{animal.name}</p>
                    <p className="text-sm text-slate-500">{animal.species}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      className="inline-flex min-h-10 items-center gap-2 rounded-md border border-slate-300 px-3 text-sm font-medium text-slate-900"
                      onClick={() => startEdit(animal)}
                      type="button"
                    >
                      <Pencil aria-hidden="true" className="size-4" />
                      編輯 {animal.name}
                    </button>
                    <button
                      className="inline-flex min-h-10 items-center gap-2 rounded-md border border-red-200 px-3 text-sm font-medium text-red-700"
                      onClick={() => deleteAnimal(animal)}
                      type="button"
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                      刪除 {animal.name}
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="rounded-md bg-slate-100 p-3 text-sm text-slate-600">
                目前沒有本機個體資料。可以先新增一筆，或用 CSV 範本匯入。
              </p>
            )}
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-700" htmlFor="csv-import-data">
              CSV 匯入資料
            </label>
            <textarea
              className="min-h-32 w-full rounded-md border border-slate-300 p-3 text-sm outline-none focus:ring-2 focus:ring-slate-900"
              id="csv-import-data"
              onChange={(event) => setCsvInput(event.target.value)}
              placeholder="貼上從 Excel 匯出的 CSV"
              value={csvInput}
            />
            <div className="flex flex-wrap gap-2">
              <button
                className="inline-flex min-h-10 items-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white disabled:bg-slate-300"
                disabled={!csvInput.trim()}
                onClick={() => importCsv()}
                type="button"
              >
                <FileUp aria-hidden="true" className="size-4" />
                匯入 CSV
              </button>
              <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md border border-slate-300 px-3 text-sm font-medium text-slate-900">
                上傳 CSV 檔案
                <input
                  accept=".csv,text/csv"
                  aria-label="上傳 CSV 檔案"
                  className="sr-only"
                  onChange={importFile}
                  type="file"
                />
              </label>
            </div>
          </div>
        </div>

        {draft ? (
          <form
            aria-label="編輯個體資料"
            className="mt-4 grid gap-3 rounded-md border border-slate-200 bg-slate-50 p-3 md:grid-cols-2"
            onSubmit={saveDraft}
          >
            <TextField label="名稱" onChange={(value) => setDraft({ ...draft, name: value })} value={draft.name} />
            <TextField
              label="物種"
              onChange={(value) => setDraft({ ...draft, species: value })}
              value={draft.species}
            />
            <TextField
              label="品系/型態"
              onChange={(value) => setDraft({ ...draft, morph: value })}
              value={draft.morph ?? ""}
            />
            <TextField
              label="位置"
              onChange={(value) => setDraft({ ...draft, location: value })}
              value={draft.location ?? ""}
            />
            <SelectField
              label="性別"
              onChange={(value) => setDraft({ ...draft, sex: value as Sex })}
              options={sexOptions}
              value={draft.sex}
            />
            <SelectField
              label="狀態"
              onChange={(value) => setDraft({ ...draft, status: value as AnimalStatus })}
              options={statusOptions}
              value={draft.status}
            />
            <TextField
              label="入手日期"
              onChange={(value) => setDraft({ ...draft, acquiredDate: value })}
              type="date"
              value={draft.acquiredDate ?? ""}
            />
            <TextField
              label="孵化日期"
              onChange={(value) => setDraft({ ...draft, hatchDate: value })}
              type="date"
              value={draft.hatchDate ?? ""}
            />
            <div className="grid gap-2 rounded-md border border-slate-200 bg-white p-3 md:col-span-2">
              <p className="text-sm font-medium text-slate-700">個體照片</p>
              {draft.photoUrl ? (
                <div
                  aria-label="個體照片預覽"
                  className="h-32 rounded-md bg-cover bg-center"
                  role="img"
                  style={{ backgroundImage: `url(${draft.photoUrl})` }}
                />
              ) : (
                <p className="rounded-md bg-slate-100 p-3 text-sm text-slate-500">尚未上傳照片</p>
              )}
              <label className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-md border border-slate-300 px-3 text-sm font-medium text-slate-900">
                <Upload aria-hidden="true" className="size-4" />
                上傳個體照片
                <input
                  accept="image/*"
                  aria-label="上傳個體照片"
                  className="sr-only"
                  onChange={importPhoto}
                  type="file"
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-2 md:col-span-2">
              <button
                className="inline-flex min-h-10 items-center rounded-md bg-slate-950 px-4 text-sm font-medium text-white"
                type="submit"
              >
                儲存變更
              </button>
              <button
                className="inline-flex min-h-10 items-center rounded-md border border-slate-300 px-4 text-sm font-medium text-slate-900"
                onClick={() => setDraft(null)}
                type="button"
              >
                取消
              </button>
            </div>
          </form>
        ) : null}

        {message ? <p className="mt-3 rounded-md bg-teal-50 p-3 text-sm text-teal-900">{message}</p> : null}
      </section>

      <AnimalsHome animals={animals} onAdd={startCreate} />
    </div>
  );
}

function TextField({
  label,
  onChange,
  type = "text",
  value,
}: {
  label: string;
  onChange: (value: string) => void;
  type?: string;
  value: string;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <input
        className="mt-1 min-h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-slate-900"
        onChange={(event) => onChange(event.target.value)}
        type={type}
        value={value}
      />
    </label>
  );
}

function SelectField({
  label,
  onChange,
  options,
  value,
}: {
  label: string;
  onChange: (value: string) => void;
  options: Array<[string, string]>;
  value: string;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <select
        className="mt-1 min-h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-slate-900"
        onChange={(event) => onChange(event.target.value)}
        value={value}
      >
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        ))}
      </select>
    </label>
  );
}

function nullableDraftValue(value: string | null): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed ? trimmed : null;
}

function uniqueProfileId(name: string, animals: Animal[]): string {
  const baseId =
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "animal";
  const usedIds = new Set(animals.map((animal) => animal.id));
  if (!usedIds.has(baseId)) return baseId;

  let suffix = 2;
  let candidate = `${baseId}-${suffix}`;
  while (usedIds.has(candidate)) {
    suffix += 1;
    candidate = `${baseId}-${suffix}`;
  }
  return candidate;
}
