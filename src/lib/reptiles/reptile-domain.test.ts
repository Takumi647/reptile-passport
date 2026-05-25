import { describe, expect, test } from "vitest";
import { formatGeneticsSummary, formatLineageLabel } from "./copy";
import { getAnimalsHomeMode } from "./home-mode";
import { recordTypes } from "./record-types";

describe("reptile domain copy and layout decisions", () => {
  test("selects an intentional one-animal home mode", () => {
    expect(getAnimalsHomeMode(1)).toBe("single");
    expect(getAnimalsHomeMode(2)).toBe("comfort");
    expect(getAnimalsHomeMode(3)).toBe("comfort");
    expect(getAnimalsHomeMode(4)).toBe("collection");
  });

  test("uses contextual Chinese copy instead of raw Unknown", () => {
    expect(formatLineageLabel("sire", null)).toBe("父系未記錄");
    expect(formatLineageLabel("dam", null)).toBe("母系未記錄");
    expect(formatGeneticsSummary({ morph: "Normal", genes: [] })).toBe("一般型 / 基因資訊未記錄");
  });

  test("defines the seven version-one record types", () => {
    expect(recordTypes.map((type) => type.id)).toEqual([
      "feeding",
      "weight",
      "length",
      "waste",
      "shed",
      "cleaning",
      "health",
    ]);
  });
});
