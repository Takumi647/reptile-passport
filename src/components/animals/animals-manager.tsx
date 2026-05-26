"use client";

import { ChangeEvent, FormEvent, useMemo, useState, useSyncExternalStore } from "react";
import { Download, FileUp, Pencil, Trash2 } from "lucide-react";
import {
  animalImportTemplate,
  mergeImportedAnimals,
  parseAnimalsCsv,
} from "@/lib/reptiles/animal-import";
import {
  parseAnimalsStorageSnapshot,
  readAnimalsStorageSnapshot,
  subscribeToStoredAnimals,
  writeStoredAnimals,
} from "@/lib/reptiles/animal-storage";
import type { Animal, AnimalStatus, Sex } from "@/lib/reptiles/types";
import { AnimalsHome } from "./animals-home";

type AnimalDraft = Pick<
  Animal,
  "id" | "name" | "species" | "morph" | "sex" | "status" | "location" | "acquiredDate" | "hatchDate"
>;

const statusOptions: AnimalStatus[] = ["active", "watch", "shedding", "retired", "deceased"];
const sexOptions: Sex[] = ["unknown", "female", "male"];

export function AnimalsManager({ initialAnimals }: { initialAnimals: Animal[] }) {
  const animalsSnapshot = useSyncExternalStore(
    subscribeToStoredAnimals,
    readAnimalsStorageSnapshot,
    () => null,
  );
  const animals = useMemo(
    () => parseAnimalsStorageSnapshot(animalsSnapshot, initialAnimals),
    [animalsSnapshot, initialAnimals],
  );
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
      setMessage("Name and species are required");
      return;
    }

    const nextAnimal: Animal = {
      id: draft.id || uniqueProfileId(name, animals),
      name,
      species,
      morph: nullableDraftValue(draft.morph),
      sex: draft.sex,
      status: draft.status,
      photoUrl: null,
      acquiredDate: nullableDraftValue(draft.acquiredDate),
      hatchDate: nullableDraftValue(draft.hatchDate),
      location: nullableDraftValue(draft.location),
      sireId: null,
      damId: null,
      clutchId: null,
      genes: [],
    };
    const existing = animals.some((animal) => animal.id === draft.id);
    replaceAnimals(
      existing
        ? animals.map((animal) => (animal.id === draft.id ? { ...animal, ...nextAnimal } : animal))
        : [...animals, nextAnimal],
    );
    setDraft(null);
    setMessage("Profile saved");
  }

  function deleteAnimal(animal: Animal) {
    if (!window.confirm(`Delete ${animal.name}? This only removes the local profile for now.`)) return;
    replaceAnimals(animals.filter((candidate) => candidate.id !== animal.id));
    setMessage(`${animal.name} deleted`);
    if (draft?.id === animal.id) setDraft(null);
  }

  function importCsv(text = csvInput) {
    const result = parseAnimalsCsv(text);
    if (result.errors.length > 0) {
      setMessage(result.errors.map((error) => `Row ${error.row}: ${error.message}`).join("; "));
      return;
    }
    if (result.animals.length === 0) {
      setMessage("No profiles found in CSV");
      return;
    }

    replaceAnimals(mergeImportedAnimals(animals, result.animals));
    setCsvInput("");
    setMessage(`Imported ${result.animals.length} profile${result.animals.length === 1 ? "" : "s"}`);
  }

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    const text = await file.text();
    setCsvInput(text);
    importCsv(text);
    event.currentTarget.value = "";
  }

  return (
    <div className="space-y-5">
      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-teal-700">Local profiles</p>
            <h1 className="text-xl font-semibold text-slate-950">Profile management</h1>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Edit names, delete local profiles, or import an Excel-saved CSV template.
            </p>
          </div>
          <a
            className="inline-flex min-h-10 items-center gap-2 rounded-md border border-slate-300 px-3 text-sm font-medium text-slate-900 transition hover:bg-slate-100"
            download="reptile-passport-import-template.csv"
            href={templateHref}
          >
            <Download aria-hidden="true" className="size-4" />
            Download CSV template
          </a>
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
                      Edit {animal.name}
                    </button>
                    <button
                      className="inline-flex min-h-10 items-center gap-2 rounded-md border border-red-200 px-3 text-sm font-medium text-red-700"
                      onClick={() => deleteAnimal(animal)}
                      type="button"
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                      Delete {animal.name}
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="rounded-md bg-slate-100 p-3 text-sm text-slate-600">
                No local profiles yet. Add one by importing the CSV template.
              </p>
            )}
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-700" htmlFor="csv-import-data">
              CSV import data
            </label>
            <textarea
              className="min-h-32 w-full rounded-md border border-slate-300 p-3 text-sm outline-none focus:ring-2 focus:ring-slate-900"
              id="csv-import-data"
              onChange={(event) => setCsvInput(event.target.value)}
              placeholder="Paste CSV exported from Excel"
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
                Import CSV
              </button>
              <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md border border-slate-300 px-3 text-sm font-medium text-slate-900">
                Upload CSV file
                <input
                  accept=".csv,text/csv"
                  aria-label="Upload CSV file"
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
            aria-label="Edit profile"
            className="mt-4 grid gap-3 rounded-md border border-slate-200 bg-slate-50 p-3 md:grid-cols-2"
            onSubmit={saveDraft}
          >
            <TextField label="Name" onChange={(value) => setDraft({ ...draft, name: value })} value={draft.name} />
            <TextField
              label="Species"
              onChange={(value) => setDraft({ ...draft, species: value })}
              value={draft.species}
            />
            <TextField
              label="Morph"
              onChange={(value) => setDraft({ ...draft, morph: value })}
              value={draft.morph ?? ""}
            />
            <TextField
              label="Location"
              onChange={(value) => setDraft({ ...draft, location: value })}
              value={draft.location ?? ""}
            />
            <SelectField
              label="Sex"
              onChange={(value) => setDraft({ ...draft, sex: value as Sex })}
              options={sexOptions}
              value={draft.sex}
            />
            <SelectField
              label="Status"
              onChange={(value) => setDraft({ ...draft, status: value as AnimalStatus })}
              options={statusOptions}
              value={draft.status}
            />
            <TextField
              label="Acquired date"
              onChange={(value) => setDraft({ ...draft, acquiredDate: value })}
              type="date"
              value={draft.acquiredDate ?? ""}
            />
            <TextField
              label="Hatch date"
              onChange={(value) => setDraft({ ...draft, hatchDate: value })}
              type="date"
              value={draft.hatchDate ?? ""}
            />
            <div className="flex flex-wrap gap-2 md:col-span-2">
              <button
                className="inline-flex min-h-10 items-center rounded-md bg-slate-950 px-4 text-sm font-medium text-white"
                type="submit"
              >
                Save changes
              </button>
              <button
                className="inline-flex min-h-10 items-center rounded-md border border-slate-300 px-4 text-sm font-medium text-slate-900"
                onClick={() => setDraft(null)}
                type="button"
              >
                Cancel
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
  options: string[];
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
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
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
