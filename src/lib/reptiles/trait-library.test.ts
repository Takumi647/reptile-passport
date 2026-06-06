import { describe, expect, test } from "vitest";
import {
  ballPythonTraitCatalog,
  displayTraitName,
  getTraitCatalogForSpecies,
  getTraitRiskWarnings,
} from "./trait-library";

describe("trait library", () => {
  test("displays bilingual names when a Chinese name exists", () => {
    const albino = ballPythonTraitCatalog.find((trait) => trait.id === "albino");
    if (!albino) throw new Error("missing Albino trait");

    expect(displayTraitName(albino)).toBe("白化 / Albino");
  });

  test("keeps English-only names when a translation is not recorded", () => {
    const placeholder = {
      id: "arctic",
      inheritance: "incomplete_dominant" as const,
      label: "Arctic",
    };

    expect(displayTraitName(placeholder)).toBe("Arctic");
  });

  test("exposes health risk warnings for risky ball python traits", () => {
    const spider = ballPythonTraitCatalog.find((trait) => trait.id === "spider");
    if (!spider) throw new Error("missing Spider trait");

    expect(getTraitRiskWarnings(spider)).toEqual([
      "搖頭隱憂：這個基因可能有神經性搖頭問題。",
      "超級體死亡：這個基因打成 super form 可能死亡或快速死亡。",
    ]);
  });

  test("uses the ball python catalog for Chinese and English species names", () => {
    expect(getTraitCatalogForSpecies("球蟒").some((trait) => trait.id === "albino")).toBe(true);
    expect(getTraitCatalogForSpecies("Ball Python").some((trait) => trait.id === "albino")).toBe(true);
  });
});
