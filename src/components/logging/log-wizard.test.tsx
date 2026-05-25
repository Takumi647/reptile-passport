import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { fixtureAnimals } from "@/lib/reptiles/fixtures";
import { recordTypes } from "@/lib/reptiles/record-types";
import { LogWizard } from "./log-wizard";

describe("LogWizard", () => {
  test("shows all seven record types and recent animals", () => {
    render(<LogWizard animals={fixtureAnimals} />);

    for (const recordType of recordTypes) {
      expect(screen.getByRole("button", { name: recordType.label })).toBeInTheDocument();
    }

    expect(screen.getByRole("button", { name: "Mochi" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Nori" })).toBeInTheDocument();
  });

  test("marks a preselected animal from the route", () => {
    render(<LogWizard animals={fixtureAnimals} preselectedAnimalId="nori" />);

    expect(screen.getByRole("button", { name: "Nori" })).toHaveAttribute("aria-pressed", "true");
  });
});
