import type { Animal, AnimalStatus, Sex } from "./types";

export const ANIMAL_IMPORT_COLUMNS = [
  "name",
  "species",
  "morph",
  "sex",
  "status",
  "location",
  "acquiredDate",
  "hatchDate",
  "sireName",
  "damName",
  "clutchId",
  "genes",
] as const;

type ImportColumn = (typeof ANIMAL_IMPORT_COLUMNS)[number];

export type AnimalImportError = {
  row: number;
  message: string;
};

export type AnimalImportResult = {
  animals: Animal[];
  errors: AnimalImportError[];
};

const validSexes = new Set<Sex>(["male", "female", "unknown"]);
const validStatuses = new Set<AnimalStatus>(["active", "watch", "shedding", "retired", "deceased"]);

export function animalImportTemplate(): string {
  return [
    ANIMAL_IMPORT_COLUMNS.join(","),
    "Mochi,Ball Python,Normal,unknown,active,Rack A1,2026-05-01,,,,,",
  ].join("\n");
}

export function parseAnimalsCsv(csv: string): AnimalImportResult {
  const rows = parseCsv(csv);
  const [headerRow, ...dataRows] = rows;
  const errors: AnimalImportError[] = [];
  const animals: Animal[] = [];

  if (!headerRow) {
    return { animals, errors: [{ row: 1, message: "CSV header is required" }] };
  }

  const headers = headerRow.map((header) => header.replace(/^\uFEFF/, "").trim());
  const columnIndexes = new Map<ImportColumn, number>();

  for (const column of ANIMAL_IMPORT_COLUMNS) {
    const index = headers.indexOf(column);
    if (index === -1) {
      errors.push({ row: 1, message: `${column} column is required` });
    } else {
      columnIndexes.set(column, index);
    }
  }

  if (errors.length > 0) return { animals, errors };

  dataRows.forEach((row, index) => {
    const rowNumber = index + 2;
    if (row.every((cell) => cell.trim() === "")) return;

    const get = (column: ImportColumn) => row[columnIndexes.get(column) ?? -1]?.trim() ?? "";
    const rowErrors: AnimalImportError[] = [];
    const name = get("name");
    const species = get("species");
    const sex = normalizeSex(get("sex"));
    const status = normalizeStatus(get("status"));

    if (!name) rowErrors.push({ row: rowNumber, message: "name is required" });
    if (!species) rowErrors.push({ row: rowNumber, message: "species is required" });
    if (!sex) rowErrors.push({ row: rowNumber, message: "sex must be male, female, or unknown" });
    if (!status) rowErrors.push({ row: rowNumber, message: "status is not supported" });

    if (rowErrors.length > 0 || !sex || !status) {
      errors.push(...rowErrors);
      return;
    }

    animals.push({
      id: slugify(name, rowNumber),
      name,
      species,
      morph: nullableCell(get("morph")),
      sex,
      status,
      photoUrl: null,
      acquiredDate: nullableCell(get("acquiredDate")),
      hatchDate: nullableCell(get("hatchDate")),
      location: nullableCell(get("location")),
      sireId: nullableCell(get("sireName")),
      damId: nullableCell(get("damName")),
      clutchId: nullableCell(get("clutchId")),
      genes: parseGenes(get("genes")),
    });
  });

  return { animals, errors };
}

export function mergeImportedAnimals(existing: Animal[], imported: Animal[]): Animal[] {
  const usedIds = new Set(existing.map((animal) => animal.id));
  const merged = [...existing];

  for (const animal of imported) {
    const id = uniqueId(animal.id, usedIds);
    usedIds.add(id);
    merged.push({ ...animal, id });
  }

  return merged;
}

function parseCsv(csv: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let index = 0; index < csv.length; index += 1) {
    const char = csv[index];
    const next = csv[index + 1];

    if (char === '"' && inQuotes && next === '"') {
      field += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (char === "," && !inQuotes) {
      row.push(field);
      field = "";
      continue;
    }

    if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && next === "\n") index += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      continue;
    }

    field += char;
  }

  row.push(field);
  if (row.length > 1 || row[0] !== "") rows.push(row);
  return rows;
}

function nullableCell(value: string): string | null {
  const normalized = value.trim();
  if (!normalized) return null;

  const lower = normalized.toLowerCase();
  if (["unknown", "n/a", "na", "none", "null", "-", "未知"].includes(lower)) {
    return null;
  }

  return normalized;
}

function normalizeSex(value: string): Sex | null {
  const normalized = value.trim().toLowerCase() || "unknown";
  return validSexes.has(normalized as Sex) ? (normalized as Sex) : null;
}

function normalizeStatus(value: string): AnimalStatus | null {
  const normalized = value.trim().toLowerCase() || "active";
  return validStatuses.has(normalized as AnimalStatus) ? (normalized as AnimalStatus) : null;
}

function parseGenes(value: string): Animal["genes"] {
  return value
    .split(/[;|]/)
    .map((gene) => gene.trim())
    .filter(Boolean)
    .map((name, index) => ({
      id: `${slugify(name, index + 1)}-${index + 1}`,
      name,
      kind: "visible",
      confidence: "not_recorded",
      evidenceFileIds: [],
    }));
}

function slugify(value: string, fallbackIndex: number): string {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || `animal-${fallbackIndex}`;
}

function uniqueId(baseId: string, usedIds: Set<string>): string {
  if (!usedIds.has(baseId)) return baseId;

  let suffix = 2;
  let candidate = `${baseId}-${suffix}`;
  while (usedIds.has(candidate)) {
    suffix += 1;
    candidate = `${baseId}-${suffix}`;
  }
  return candidate;
}
