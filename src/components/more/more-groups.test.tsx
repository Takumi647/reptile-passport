import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { MoreGroups } from "./more-groups";

describe("MoreGroups", () => {
  test("renders the four approved groups", () => {
    render(<MoreGroups />);

    for (const label of ["Care Tools", "Breeding", "Data", "Settings"]) {
      expect(screen.getByRole("heading", { name: label })).toBeInTheDocument();
    }
  });
});
