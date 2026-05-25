import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { fixtureAnimals } from "@/lib/reptiles/fixtures";
import { SharePreview } from "./share-preview";

describe("SharePreview", () => {
  test("shows public passport data and hides private sections by default", () => {
    render(<SharePreview animal={fixtureAnimals[0]} />);

    expect(screen.getByRole("heading", { name: "Mochi" })).toBeInTheDocument();
    expect(screen.getAllByText("一般型 / 基因資訊未記錄").length).toBeGreaterThan(0);
    expect(screen.queryByText("成本")).not.toBeInTheDocument();
    expect(screen.queryByText("私人備註")).not.toBeInTheDocument();
    expect(screen.queryByText(/Unknown/i)).not.toBeInTheDocument();
  });
});
