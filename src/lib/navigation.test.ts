import { describe, expect, test } from "vitest";
import { animalTabs, bottomNavItems, moreGroups } from "./navigation";

describe("navigation config", () => {
  test("uses the approved four-item bottom navigation", () => {
    expect(bottomNavItems.map((item) => item.label)).toEqual(["個體", "紀錄", "日曆", "更多"]);
  });

  test("uses the approved animal tab order", () => {
    expect(animalTabs.map((tab) => tab.label)).toEqual(["護照", "時間軸", "基因", "繁殖", "檔案"]);
  });

  test("keeps More grouped instead of flat", () => {
    expect(moreGroups.map((group) => group.label)).toEqual(["照護工具", "繁殖", "資料", "設定"]);
  });
});
