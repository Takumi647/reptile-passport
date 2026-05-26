import { describe, expect, test } from "vitest";
import {
  ANIMAL_IMPORT_COLUMNS,
  animalImportTemplate,
  mergeImportedAnimals,
  parseAnimalsCsv,
} from "./animal-import";
import type { Animal } from "./types";

describe("animal CSV import", () => {
  test("exports the approved Excel-friendly template columns", () => {
    expect(ANIMAL_IMPORT_COLUMNS).toEqual([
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
    ]);
    expect(animalImportTemplate().split(/\r?\n/)[0]).toBe(ANIMAL_IMPORT_COLUMNS.join(","));
  });

  test("parses rows from an Excel-saved CSV into animals", () => {
    const csv = [
      ANIMAL_IMPORT_COLUMNS.join(","),
      'Luna,Ball Python,Normal,unknown,active,Rack B1,2026-05-20,,未知,,clutch-a,"Pastel;Het Pied"',
    ].join("\n");

    const result = parseAnimalsCsv(csv);

    expect(result.errors).toEqual([]);
    expect(result.animals).toHaveLength(1);
    expect(result.animals[0]).toMatchObject({
      id: "luna",
      name: "Luna",
      species: "Ball Python",
      morph: "Normal",
      sex: "unknown",
      status: "active",
      location: "Rack B1",
      acquiredDate: "2026-05-20",
      hatchDate: null,
      sireId: null,
      damId: null,
      clutchId: "clutch-a",
    });
    expect(result.animals[0].genes.map((gene) => gene.name)).toEqual(["Pastel", "Het Pied"]);
  });

  test("reports missing required fields and invalid enum values", () => {
    const csv = [
      ANIMAL_IMPORT_COLUMNS.join(","),
      "NoSpecies,,Normal,other,awake,,,,,,,",
    ].join("\n");

    const result = parseAnimalsCsv(csv);

    expect(result.animals).toHaveLength(0);
    expect(result.errors.map((error) => error.message)).toEqual([
      "species is required",
      "sex must be male, female, or unknown",
      "status is not supported",
    ]);
  });

  test("keeps imported ids unique when merging with existing profiles", () => {
    const existing: Animal[] = [
      {
        id: "luna",
        name: "Luna",
        species: "Ball Python",
        morph: null,
        sex: "unknown",
        status: "active",
        photoUrl: null,
        acquiredDate: null,
        hatchDate: null,
        location: null,
        sireId: null,
        damId: null,
        clutchId: null,
        genes: [],
      },
    ];
    const imported = [{ ...existing[0], name: "Luna 2" }];

    expect(mergeImportedAnimals(existing, imported).map((animal) => animal.id)).toEqual([
      "luna",
      "luna-2",
    ]);
  });
});
