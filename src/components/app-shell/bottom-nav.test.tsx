import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { BottomNav } from "./bottom-nav";

describe("BottomNav", () => {
  test("renders four top-level destinations with labels", () => {
    render(<BottomNav />);

    expect(screen.getByRole("link", { name: "Animals" })).toHaveAttribute("href", "/animals");
    expect(screen.getByRole("link", { name: "Log" })).toHaveAttribute("href", "/log");
    expect(screen.getByRole("link", { name: "Calendar" })).toHaveAttribute("href", "/calendar");
    expect(screen.getByRole("link", { name: "More" })).toHaveAttribute("href", "/more");
  });
});
