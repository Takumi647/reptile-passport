import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { fixtureAnimals } from "@/lib/reptiles/fixtures";
import { ANIMAL_IMPORT_COLUMNS } from "@/lib/reptiles/animal-import";
import { ANIMALS_STORAGE_KEY } from "@/lib/reptiles/animal-storage";
import { AnimalsManager } from "./animals-manager";

describe("AnimalsManager", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  test("edits a profile name and persists it locally", async () => {
    const user = userEvent.setup();
    render(<AnimalsManager initialAnimals={[fixtureAnimals[0]]} />);

    await user.click(screen.getByRole("button", { name: "Edit Mochi" }));
    const form = screen.getByRole("form", { name: "Edit profile" });
    await user.clear(within(form).getByLabelText("Name"));
    await user.type(within(form).getByLabelText("Name"), "Momo");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(screen.getByRole("heading", { name: "Momo" })).toBeInTheDocument();
    expect(localStorage.getItem(ANIMALS_STORAGE_KEY)).toContain('"name":"Momo"');
  });

  test("deletes a profile after confirmation", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    render(<AnimalsManager initialAnimals={[fixtureAnimals[0]]} />);

    await user.click(screen.getByRole("button", { name: "Delete Mochi" }));

    expect(screen.queryByRole("heading", { name: "Mochi" })).not.toBeInTheDocument();
    expect(localStorage.getItem(ANIMALS_STORAGE_KEY)).toBe("[]");
  });

  test("imports profiles from pasted CSV data", async () => {
    const user = userEvent.setup();
    const csv = [
      ANIMAL_IMPORT_COLUMNS.join(","),
      "Luna,Ball Python,Normal,unknown,active,Rack B1,2026-05-20,,,,,Pastel",
    ].join("\n");
    render(<AnimalsManager initialAnimals={[]} />);

    await user.type(screen.getByLabelText("CSV import data"), csv);
    await user.click(screen.getByRole("button", { name: "Import CSV" }));

    expect(screen.getByRole("heading", { name: "Luna" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View Passport" })).toHaveAttribute("href", "/animals/luna");
    expect(screen.getByText("Imported 1 profile")).toBeInTheDocument();
  });

  test("opens a new local profile form from the Animals Add action", async () => {
    const user = userEvent.setup();
    render(<AnimalsManager initialAnimals={[]} />);

    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(screen.getByRole("form", { name: "Edit profile" })).toBeInTheDocument();
    expect(screen.getByLabelText("Name")).toHaveValue("");
    expect(screen.getByLabelText("Species")).toHaveValue("");
  });
});
