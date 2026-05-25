import type { Animal } from "./types";

type LineageRole = "sire" | "dam" | "clutch";

export function formatLineageLabel(role: LineageRole, value: string | null): string {
  if (value) return value;

  if (role === "sire") return "父系未記錄";
  if (role === "dam") return "母系未記錄";
  return "來源窩次未記錄";
}

export function formatGeneticsSummary(input: Pick<Animal, "morph" | "genes">): string {
  const morph = input.morph?.trim();

  if ((!morph || morph.toLowerCase() === "normal") && input.genes.length === 0) {
    return "一般型 / 基因資訊未記錄";
  }

  if (morph && input.genes.length === 0) {
    return `${morph} / het 資訊未記錄`;
  }

  const geneLabels = input.genes.map((gene) => gene.name).join(" · ");
  return morph ? `${morph} / ${geneLabels}` : geneLabels;
}

export function formatSourceLabel(source: string | null): string {
  return source?.trim() ? source : "來源未提供";
}
