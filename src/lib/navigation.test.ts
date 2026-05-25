import { describe, expect, test } from "vitest";
import { animalTabs, bottomNavItems, moreGroups } from "./navigation";

describe("navigation config", () => {
  test("uses the approved four-item bottom navigation", () => {
    expect(bottomNavItems.map((item) => item.label)).toEqual(["Animals", "Log", "Calendar", "More"]);
  });

  test("uses the approved animal tab order", () => {
    expect(animalTabs.map((tab) => tab.label)).toEqual(["Passport", "Timeline", "Genetics", "Breeding", "Files"]);
  });

  test("keeps More grouped instead of flat", () => {
    expect(moreGroups.map((group) => group.label)).toEqual(["Care Tools", "Breeding", "Data", "Settings"]);
  });
});
