import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { BottomNav } from "./bottom-nav";

describe("BottomNav", () => {
  test("renders four top-level destinations with labels", () => {
    render(<BottomNav />);

    expect(screen.getByRole("link", { name: "個體" })).toHaveAttribute("href", "/animals");
    expect(screen.getByRole("link", { name: "紀錄" })).toHaveAttribute("href", "/log");
    expect(screen.getByRole("link", { name: "日曆" })).toHaveAttribute("href", "/calendar");
    expect(screen.getByRole("link", { name: "更多" })).toHaveAttribute("href", "/more");
  });
});
