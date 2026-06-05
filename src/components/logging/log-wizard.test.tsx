import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test } from "vitest";
import { fixtureAnimals } from "@/lib/reptiles/fixtures";
import { LOG_DRAFTS_STORAGE_KEY } from "@/lib/reptiles/log-drafts";
import { recordTypes } from "@/lib/reptiles/record-types";
import { LogWizard } from "./log-wizard";

describe("LogWizard", () => {
  beforeEach(() => {
    localStorage.clear();
  });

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

  test("expands the selected record card with type-specific inputs", async () => {
    const user = userEvent.setup();
    render(<LogWizard animals={fixtureAnimals} preselectedAnimalId="mochi" />);

    await user.click(screen.getByRole("button", { name: "體重" }));

    const weightPanel = screen.getByRole("region", { name: "體重紀錄" });
    expect(screen.queryByRole("heading", { name: "Details" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "體重" })).toHaveAttribute("aria-expanded", "true");
    expect(weightPanel).toContainElement(screen.getByLabelText("測量日期"));
    expect(weightPanel).toContainElement(screen.getByLabelText("重量"));
    expect(weightPanel).toContainElement(screen.getByLabelText("單位"));
    expect(screen.getByLabelText("單位")).toHaveValue("g");
    expect(weightPanel).toContainElement(screen.getByRole("button", { name: "上傳照片" }));
  });

  test("uses date-first inline forms for shed waste and health records", async () => {
    const user = userEvent.setup();
    render(<LogWizard animals={fixtureAnimals} preselectedAnimalId="mochi" />);

    await user.click(screen.getByRole("button", { name: "蛻皮" }));
    const shedPanel = screen.getByRole("region", { name: "蛻皮紀錄" });
    expect(shedPanel).toContainElement(screen.getByLabelText("蛻皮日期"));
    expect(shedPanel).toContainElement(screen.getByLabelText("完整度"));

    await user.click(screen.getByRole("button", { name: "排泄" }));
    const wastePanel = screen.getByRole("region", { name: "排泄紀錄" });
    expect(wastePanel).toContainElement(screen.getByLabelText("排泄日期"));
    expect(wastePanel).toContainElement(screen.getByLabelText("類型"));
    expect(screen.queryByRole("region", { name: "蛻皮紀錄" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "健康觀察" }));
    const healthPanel = screen.getByRole("region", { name: "健康觀察紀錄" });
    expect(healthPanel).toContainElement(screen.getByLabelText("觀察日期"));
    expect(healthPanel).toContainElement(screen.getByLabelText("觀察內容"));
  });

  test("saves a draft with visible feedback", async () => {
    const user = userEvent.setup();
    render(<LogWizard animals={fixtureAnimals} preselectedAnimalId="mochi" />);

    await user.click(screen.getByRole("button", { name: "體重" }));
    await user.type(screen.getByLabelText("測量日期"), "2026-06-05");
    await user.type(screen.getByLabelText("重量"), "125");
    await user.click(screen.getByRole("button", { name: "Save draft" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Draft saved");

    const drafts = JSON.parse(localStorage.getItem(LOG_DRAFTS_STORAGE_KEY) ?? "[]");
    expect(drafts).toHaveLength(1);
    expect(drafts[0]).toMatchObject({
      animalId: "mochi",
      recordType: "weight",
      values: {
        "weight-date": "2026-06-05",
        "weight-unit": "g",
        "weight-value": "125",
      },
    });
  });
});
