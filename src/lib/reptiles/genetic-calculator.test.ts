import { describe, expect, test } from "vitest";
import {
  calculateOffspringOutcomes,
  calculateTraitOutcomes,
  formatProbability,
  hognoseTraitCatalog,
} from "./genetic-calculator";

describe("genetic calculator", () => {
  test("calculates recessive het x het outcomes", () => {
    const albino = hognoseTraitCatalog.find((trait) => trait.id === "amelanistic");
    if (!albino) throw new Error("missing amelanistic trait");

    expect(calculateTraitOutcomes(albino, "het", "het")).toEqual([
      { probability: 0.25, state: "visual", traitLabel: "Amelanistic", label: "Amelanistic" },
      { probability: 0.5, state: "het", traitLabel: "Amelanistic", label: "Het Amelanistic" },
      { probability: 0.25, state: "none", traitLabel: "Amelanistic", label: "Normal" },
    ]);
  });

  test("calculates incomplete dominant visual x visual outcomes", () => {
    const arctic = hognoseTraitCatalog.find((trait) => trait.id === "arctic");
    if (!arctic) throw new Error("missing arctic trait");

    expect(calculateTraitOutcomes(arctic, "visual", "visual")).toEqual([
      { probability: 0.25, state: "super", traitLabel: "Arctic", label: "Super Arctic" },
      { probability: 0.5, state: "visual", traitLabel: "Arctic", label: "Arctic" },
      { probability: 0.25, state: "none", traitLabel: "Arctic", label: "Normal" },
    ]);
  });

  test("combines multiple trait outcomes into morph rows", () => {
    const outcomes = calculateOffspringOutcomes(
      {
        amelanistic: "visual",
      },
      {
        arctic: "visual",
      },
    );

    expect(outcomes.map((outcome) => [formatProbability(outcome.probability), outcome.morphName])).toEqual([
      ["1/2 (50%)", "Arctic Het Amelanistic"],
      ["1/2 (50%)", "Het Amelanistic"],
    ]);
  });
});
