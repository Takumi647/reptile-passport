import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test } from "vitest";
import { FEED_ITEMS_STORAGE_KEY } from "@/lib/reptiles/feed-items";
import { fixtureAnimals } from "@/lib/reptiles/fixtures";
import { LOG_RECORDS_STORAGE_KEY } from "@/lib/reptiles/log-records";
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

  test("offers a back link to the selected animal profile", () => {
    render(<LogWizard animals={fixtureAnimals} preselectedAnimalId="mochi" />);

    expect(screen.getByRole("link", { name: "回到 Mochi" })).toHaveAttribute("href", "/animals/mochi");
  });

  test("uses a shared session date as the default date for newly opened records", async () => {
    const user = userEvent.setup();
    render(<LogWizard animals={fixtureAnimals} preselectedAnimalId="mochi" />);

    await user.click(screen.getByRole("button", { name: "昨天" }));
    await user.click(screen.getByRole("button", { name: "體重" }));

    expect(screen.getByLabelText("測量日期")).toHaveValue(getRelativeDate(-1));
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
    expect(shedPanel).toContainElement(screen.getByLabelText("蛻皮階段"));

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

  test("records a shed stage from the inline shed form", async () => {
    const user = userEvent.setup();
    render(<LogWizard animals={fixtureAnimals} preselectedAnimalId="mochi" />);

    await user.click(screen.getByRole("button", { name: "蛻皮" }));
    await user.selectOptions(screen.getByLabelText("蛻皮階段"), "cloudy");
    await user.click(screen.getByRole("button", { name: "儲存紀錄" }));

    expect(await screen.findByRole("status")).toHaveTextContent("已儲存到時間軸");

    const records = JSON.parse(localStorage.getItem(LOG_RECORDS_STORAGE_KEY) ?? "[]");
    expect(records).toHaveLength(1);
    expect(records[0]).toMatchObject({
      animalId: "mochi",
      recordType: "shed",
      values: {
        "shed-stage": "cloudy",
      },
    });
  });

  test("saves a record with visible feedback", async () => {
    const user = userEvent.setup();
    render(<LogWizard animals={fixtureAnimals} preselectedAnimalId="mochi" />);

    await user.click(screen.getByRole("button", { name: "體重" }));
    await user.clear(screen.getByLabelText("測量日期"));
    await user.type(screen.getByLabelText("測量日期"), "2026-06-05");
    await user.type(screen.getByLabelText("重量"), "125");
    await user.click(screen.getByRole("button", { name: "儲存紀錄" }));

    expect(await screen.findByRole("status")).toHaveTextContent("已儲存到時間軸");
    expect(screen.getByRole("link", { name: "查看" })).toHaveAttribute("href", "/animals/mochi#timeline");

    const records = JSON.parse(localStorage.getItem(LOG_RECORDS_STORAGE_KEY) ?? "[]");
    expect(records).toHaveLength(1);
    expect(records[0]).toMatchObject({
      animalId: "mochi",
      occurredOn: "2026-06-05",
      recordType: "weight",
      values: {
        "weight-date": "2026-06-05",
        "weight-unit": "g",
        "weight-value": "125",
      },
    });
  });

  test("clears the current record form after saving so the next record starts clean", async () => {
    const user = userEvent.setup();
    render(<LogWizard animals={fixtureAnimals} preselectedAnimalId="mochi" />);

    await user.click(screen.getByRole("button", { name: "昨天" }));
    await user.click(screen.getByRole("button", { name: "體重" }));
    await user.type(screen.getByLabelText("重量"), "125");
    await user.selectOptions(screen.getByLabelText("單位"), "kg");
    await user.type(screen.getByLabelText("備註"), "剛吃完");
    await user.click(screen.getByRole("button", { name: "儲存紀錄" }));

    expect(await screen.findByRole("status")).toHaveTextContent("可繼續新增下一筆");
    expect(screen.getByLabelText("測量日期")).toHaveValue(getRelativeDate(-1));
    expect(screen.getByLabelText("重量")).toHaveValue(null);
    expect(screen.getByLabelText("單位")).toHaveValue("g");
    expect(screen.getByLabelText("備註")).toHaveValue("");

    const records = JSON.parse(localStorage.getItem(LOG_RECORDS_STORAGE_KEY) ?? "[]");
    expect(records).toHaveLength(1);
    expect(records[0].values).toMatchObject({
      "weight-notes": "剛吃完",
      "weight-unit": "kg",
      "weight-value": "125",
    });
  });

  test("records multiple custom feed items from the managed feed menu", async () => {
    const user = userEvent.setup();
    localStorage.setItem(FEED_ITEMS_STORAGE_KEY, JSON.stringify(["跳跳", "微毛乳鼠"]));
    render(<LogWizard animals={fixtureAnimals} preselectedAnimalId="mochi" />);

    await user.click(screen.getByRole("button", { name: "餵食" }));
    await user.clear(screen.getByLabelText("數量 1"));
    await user.type(screen.getByLabelText("數量 1"), "1");
    await user.click(screen.getByRole("button", { name: "新增餌料" }));
    await user.selectOptions(screen.getByLabelText("餌料 2"), "微毛乳鼠");
    await user.clear(screen.getByLabelText("數量 2"));
    await user.type(screen.getByLabelText("數量 2"), "2");
    await user.click(screen.getByRole("button", { name: "儲存紀錄" }));

    const records = JSON.parse(localStorage.getItem(LOG_RECORDS_STORAGE_KEY) ?? "[]");
    expect(records[0].values["feeding-items"]).toBe(
      JSON.stringify([
        { food: "跳跳", quantity: "1", unit: "隻" },
        { food: "微毛乳鼠", quantity: "2", unit: "隻" },
      ]),
    );
  });

  test("links feed menu management back to the current log flow", async () => {
    const user = userEvent.setup();
    render(<LogWizard animals={fixtureAnimals} preselectedAnimalId="mochi" />);

    await user.click(screen.getByRole("button", { name: "餵食" }));

    expect(screen.getByRole("link", { name: "管理餌料選單" })).toHaveAttribute(
      "href",
      "/more?back=%2Flog%3FanimalId%3Dmochi#feed-items",
    );
  });
});

function getRelativeDate(offsetDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
