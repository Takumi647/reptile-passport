import type { GeneticTraitDefinition } from "./genetic-calculator";

export type TraitRiskTag = "wobble" | "deformity" | "super_lethal";

export type ReptileTraitDefinition = GeneticTraitDefinition & {
  referenceUrls?: string[];
  riskNote?: string;
  riskTags?: TraitRiskTag[];
  zhName?: string;
};

export const ballPythonTraitCatalog: ReptileTraitDefinition[] = [
  {
    id: "albino",
    inheritance: "recessive",
    label: "Albino",
    hetLabel: "Het Albino",
    referenceUrls: ["https://pythonforbid.com/gene/"],
    zhName: "白化",
  },
  {
    id: "pastel",
    inheritance: "incomplete_dominant",
    label: "Pastel",
    superLabel: "Super Pastel",
    referenceUrls: ["https://pythonforbid.com/gene/"],
    zhName: "淡彩",
  },
  {
    id: "spider",
    inheritance: "incomplete_dominant",
    label: "Spider",
    referenceUrls: ["https://pythonforbid.com/gene/"],
    riskNote: "可能有神經性搖頭問題，super form 有死亡風險。",
    riskTags: ["wobble", "super_lethal"],
    zhName: "蜘蛛",
  },
  {
    id: "champagne",
    inheritance: "incomplete_dominant",
    label: "Champagne",
    referenceUrls: ["https://pythonforbid.com/gene/"],
    riskNote: "可能有神經性搖頭問題，super form 有死亡風險。",
    riskTags: ["wobble", "super_lethal"],
    zhName: "香檳",
  },
  {
    id: "woma",
    inheritance: "incomplete_dominant",
    label: "Woma",
    referenceUrls: ["https://pythonforbid.com/gene/"],
    riskNote: "可能有神經性搖頭問題，super form 有死亡風險。",
    riskTags: ["wobble", "super_lethal"],
    zhName: "沃瑪",
  },
  {
    id: "black-pastel",
    inheritance: "incomplete_dominant",
    label: "Black Pastel",
    referenceUrls: ["https://pythonforbid.com/gene/"],
    riskNote: "特定組合可能有畸形隱憂，繁殖前需要再次確認配對風險。",
    riskTags: ["deformity"],
    zhName: "黑淡彩",
  },
  {
    id: "cinnamon",
    inheritance: "incomplete_dominant",
    label: "Cinnamon",
    referenceUrls: ["https://pythonforbid.com/gene/"],
    riskNote: "特定組合可能有畸形隱憂，繁殖前需要再次確認配對風險。",
    riskTags: ["deformity"],
    zhName: "肉桂",
  },
  {
    id: "caramel-albino",
    inheritance: "recessive",
    label: "Caramel Albino",
    hetLabel: "Het Caramel Albino",
    referenceUrls: ["https://pythonforbid.com/gene/"],
    riskNote: "可能有畸形隱憂，繁殖前需要再次確認來源與風險。",
    riskTags: ["deformity"],
    zhName: "焦糖白化",
  },
];

export const hognoseTraitCatalog: ReptileTraitDefinition[] = [
  { id: "amelanistic", inheritance: "recessive", label: "Amelanistic", hetLabel: "Het Amelanistic" },
  { id: "axanthic", inheritance: "recessive", label: "Axanthic", hetLabel: "Het Axanthic" },
  { id: "lavender", inheritance: "recessive", label: "Lavender", hetLabel: "Het Lavender" },
  { id: "arctic", inheritance: "incomplete_dominant", label: "Arctic", superLabel: "Super Arctic" },
  { id: "anaconda", inheritance: "incomplete_dominant", label: "Anaconda", superLabel: "Superconda" },
];

export function getTraitCatalogForSpecies(species: string): ReptileTraitDefinition[] {
  const normalized = species.toLocaleLowerCase();
  if (normalized.includes("球蟒") || normalized.includes("ball python")) return ballPythonTraitCatalog;
  if (normalized.includes("hognose")) return hognoseTraitCatalog;
  return ballPythonTraitCatalog;
}

export function displayTraitName(trait: Pick<ReptileTraitDefinition, "label" | "zhName">): string {
  return trait.zhName ? `${trait.zhName} / ${trait.label}` : trait.label;
}

export function getTraitRiskWarnings(trait: Pick<ReptileTraitDefinition, "riskNote" | "riskTags">): string[] {
  const warnings = (trait.riskTags ?? []).map((tag) => riskTagLabels[tag]);
  return trait.riskNote && warnings.length === 0 ? [trait.riskNote] : warnings;
}

export function findTraitByName(name: string, catalog: ReptileTraitDefinition[]): ReptileTraitDefinition | undefined {
  const normalizedName = normalizeTraitSearchText(name);
  return catalog.find((trait) =>
    [
      trait.id,
      trait.label,
      trait.zhName,
      trait.hetLabel,
      trait.superLabel,
      displayTraitName(trait),
    ].some((candidate) => candidate && normalizeTraitSearchText(candidate) === normalizedName),
  );
}

function normalizeTraitSearchText(value: string): string {
  return value
    .toLocaleLowerCase()
    .replace(/^het\s+/, "")
    .replace(/^super\s+/, "")
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, "");
}

const riskTagLabels: Record<TraitRiskTag, string> = {
  deformity: "畸形隱憂：這個基因或特定配對可能有畸形風險。",
  super_lethal: "超級體死亡：這個基因打成 super form 可能死亡或快速死亡。",
  wobble: "搖頭隱憂：這個基因可能有神經性搖頭問題。",
};
