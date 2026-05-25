import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { CalendarView } from "./calendar-view";

describe("CalendarView", () => {
  test("defaults to Care and exposes Logs and Breeding filters", () => {
    render(<CalendarView />);

    expect(screen.getByRole("button", { name: "Care" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Logs" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Breeding" })).toBeInTheDocument();
  });
});
