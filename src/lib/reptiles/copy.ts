import type { Animal } from "./types";
import { displayTraitName, findTraitByName, getTraitCatalogForSpecies } from "./trait-library";

type LineageRole = "sire" | "dam" | "clutch";

export function formatLineageLabel(role: LineageRole, value: string | null): string {
  if (value) return value;

  if (role === "sire") return "父系未記錄";
  if (role === "dam") return "母系未記錄";
  return "來源窩次未記錄";
}

export function formatGeneticsSummary(input: Pick<Animal, "morph" | "genes"> & Partial<Pick<Animal, "species">>): string {
  const morph = input.morph?.trim();

  if ((!morph || morph.toLowerCase() === "normal") && input.genes.length === 0) {
    return "一般型 / 基因資訊未記錄";
  }

  if (morph && input.genes.length === 0) {
    return `${morph} / het 資訊未記錄`;
  }

  const catalog = "species" in input && typeof input.species === "string" ? getTraitCatalogForSpecies(input.species) : [];
  const geneLabels = input.genes
    .map((gene) => {
      const trait = findTraitByName(gene.name, catalog);
      return trait ? displayTraitName(trait) : gene.name;
    })
    .join(" · ");
  return morph ? `${morph} / ${geneLabels}` : geneLabels;
}

export function formatSourceLabel(source: string | null): string {
  return source?.trim() ? source : "來源未提供";
}
