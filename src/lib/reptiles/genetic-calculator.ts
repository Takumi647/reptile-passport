export type GeneticInheritanceMode = "recessive" | "dominant" | "incomplete_dominant";

export type GeneticParentState = "none" | "het" | "visual" | "super";

export type GeneticTraitDefinition = {
  id: string;
  label: string;
  inheritance: GeneticInheritanceMode;
  hetLabel?: string;
  superLabel?: string;
};

export type TraitOutcome = {
  probability: number;
  state: GeneticParentState;
  traitLabel: string;
  label: string;
};

export type GeneticParentSelection = Partial<Record<string, GeneticParentState>>;

export type OffspringOutcome = {
  probability: number;
  traits: string[];
  traitCount: number;
  morphName: string;
};

export const hognoseTraitCatalog: GeneticTraitDefinition[] = [
  { id: "amelanistic", inheritance: "recessive", label: "Amelanistic", hetLabel: "Het Amelanistic" },
  { id: "axanthic", inheritance: "recessive", label: "Axanthic", hetLabel: "Het Axanthic" },
  { id: "lavender", inheritance: "recessive", label: "Lavender", hetLabel: "Het Lavender" },
  { id: "arctic", inheritance: "incomplete_dominant", label: "Arctic", superLabel: "Super Arctic" },
  { id: "anaconda", inheritance: "incomplete_dominant", label: "Anaconda", superLabel: "Super Anaconda" },
];

export function calculateOffspringOutcomes(
  parent1: GeneticParentSelection,
  parent2: GeneticParentSelection,
  catalog: GeneticTraitDefinition[] = hognoseTraitCatalog,
): OffspringOutcome[] {
  const selectedTraitIds = new Set([...Object.keys(parent1), ...Object.keys(parent2)]);
  let rows: OffspringOutcome[] = [{ morphName: "Normal", probability: 1, traitCount: 0, traits: [] }];

  for (const trait of catalog) {
    if (!selectedTraitIds.has(trait.id)) continue;

    const traitOutcomes = calculateTraitOutcomes(
      trait,
      parent1[trait.id] ?? "none",
      parent2[trait.id] ?? "none",
    );

    rows = rows.flatMap((row) =>
      traitOutcomes.map((outcome) => {
        const traits = outcome.state === "none" ? row.traits : sortMorphTraits([...row.traits, outcome.label]);
        return {
          morphName: traits.length > 0 ? traits.join(" ") : "Normal",
          probability: roundProbability(row.probability * outcome.probability),
          traitCount: traits.length,
          traits,
        };
      }),
    );
  }

  return aggregateRows(rows)
    .filter((row) => row.probability > 0)
    .sort((a, b) => b.probability - a.probability || b.traitCount - a.traitCount || a.morphName.localeCompare(b.morphName));
}

export function calculateTraitOutcomes(
  trait: GeneticTraitDefinition,
  parent1State: GeneticParentState,
  parent2State: GeneticParentState,
): TraitOutcome[] {
  const parent1Copies = stateToCopies(parent1State, trait.inheritance);
  const parent2Copies = stateToCopies(parent2State, trait.inheritance);
  const outcomes = new Map<number, number>();

  for (const parent1Gamete of gameteDistribution(parent1Copies)) {
    for (const parent2Gamete of gameteDistribution(parent2Copies)) {
      const copyCount = parent1Gamete.copy + parent2Gamete.copy;
      outcomes.set(copyCount, (outcomes.get(copyCount) ?? 0) + parent1Gamete.probability * parent2Gamete.probability);
    }
  }

  return [2, 1, 0]
    .map((copies) => ({
      label: labelTraitState(trait, copiesToState(copies, trait.inheritance)),
      probability: roundProbability(outcomes.get(copies) ?? 0),
      state: copiesToState(copies, trait.inheritance),
      traitLabel: trait.label,
    }))
    .filter((outcome) => outcome.probability > 0);
}

export function formatProbability(probability: number): string {
  const denominator = 1024;
  const rawNumerator = Math.round(probability * denominator);
  const divisor = gcd(rawNumerator, denominator);
  const numerator = rawNumerator / divisor;
  const reducedDenominator = denominator / divisor;
  const percentage = Number((probability * 100).toFixed(2));

  return `${numerator}/${reducedDenominator} (${percentage}%)`;
}

function aggregateRows(rows: OffspringOutcome[]): OffspringOutcome[] {
  const byName = new Map<string, OffspringOutcome>();

  for (const row of rows) {
    const existing = byName.get(row.morphName);
    if (!existing) {
      byName.set(row.morphName, row);
      continue;
    }

    byName.set(row.morphName, {
      ...existing,
      probability: roundProbability(existing.probability + row.probability),
    });
  }

  return Array.from(byName.values());
}

function stateToCopies(state: GeneticParentState, inheritance: GeneticInheritanceMode): number {
  if (state === "none") return 0;
  if (state === "het") return 1;
  if (state === "super") return 2;
  return inheritance === "recessive" ? 2 : 1;
}

function copiesToState(copies: number, inheritance: GeneticInheritanceMode): GeneticParentState {
  if (copies <= 0) return "none";
  if (copies >= 2) return inheritance === "incomplete_dominant" ? "super" : "visual";
  return inheritance === "recessive" ? "het" : "visual";
}

function gameteDistribution(copyCount: number): Array<{ copy: 0 | 1; probability: number }> {
  if (copyCount <= 0) return [{ copy: 0, probability: 1 }];
  if (copyCount >= 2) return [{ copy: 1, probability: 1 }];
  return [
    { copy: 0, probability: 0.5 },
    { copy: 1, probability: 0.5 },
  ];
}

function labelTraitState(trait: GeneticTraitDefinition, state: GeneticParentState): string {
  if (state === "none") return "Normal";
  if (state === "het") return trait.hetLabel ?? `Het ${trait.label}`;
  if (state === "super") return trait.superLabel ?? `Super ${trait.label}`;
  return trait.label;
}

function sortMorphTraits(traits: string[]): string[] {
  return [...traits].sort((a, b) => traitDisplayRank(a) - traitDisplayRank(b) || a.localeCompare(b));
}

function traitDisplayRank(label: string): number {
  if (label.startsWith("Het ")) return 2;
  if (label.startsWith("Pos ")) return 3;
  return 1;
}

function roundProbability(value: number): number {
  return Math.round(value * 1_000_000) / 1_000_000;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    const next = x % y;
    x = y;
    y = next;
  }
  return x || 1;
}
