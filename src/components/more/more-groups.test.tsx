import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, vi } from "vitest";
import { describe, expect, test } from "vitest";
import { FEED_ITEMS_STORAGE_KEY } from "@/lib/reptiles/feed-items";
import { MoreGroups } from "./more-groups";

describe("MoreGroups", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("renders the four approved groups", () => {
    render(<MoreGroups />);

    for (const label of ["照護工具", "繁殖", "資料", "設定"]) {
      expect(screen.getByRole("heading", { name: label })).toBeInTheDocument();
    }
    expect(screen.getByRole("link", { name: "回到個體" })).toHaveAttribute("href", "/animals");
  });

  test("shows a back route for the feed menu when opened from log", () => {
    render(<MoreGroups backHref="/log?animalId=mochi" />);

    expect(screen.getByRole("link", { name: "返回" })).toHaveAttribute("href", "/log?animalId=mochi");
  });

  test("adds custom feed items for feeding record dropdowns", async () => {
    const user = userEvent.setup();
    render(<MoreGroups />);

    await user.type(screen.getByLabelText("新增餌料名稱"), "ABC");
    await user.click(screen.getByRole("button", { name: "新增餌料" }));

    expect(screen.getByText("ABC")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(FEED_ITEMS_STORAGE_KEY) ?? "[]")).toEqual([
      "跳跳",
      "微毛乳鼠",
      "小白鼠",
      "乳鼠",
      "ABC",
    ]);
  });

  test("deletes custom feed items after confirmation", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    localStorage.setItem(FEED_ITEMS_STORAGE_KEY, JSON.stringify(["跳跳", "微毛乳鼠", "ABC"]));
    render(<MoreGroups />);

    await user.click(screen.getByRole("button", { name: "刪除餌料 ABC" }));

    expect(screen.queryByText("ABC")).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(FEED_ITEMS_STORAGE_KEY) ?? "[]")).toEqual(["跳跳", "微毛乳鼠"]);
  });
});
