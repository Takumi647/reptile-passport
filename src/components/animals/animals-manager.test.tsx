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

    await user.click(screen.getByRole("button", { name: "編輯 Mochi" }));
    const form = screen.getByRole("form", { name: "編輯個體資料" });
    await user.clear(within(form).getByLabelText("名稱"));
    await user.type(within(form).getByLabelText("名稱"), "Momo");
    await user.click(screen.getByRole("button", { name: "儲存變更" }));

    expect(screen.getByRole("heading", { name: "Momo" })).toBeInTheDocument();
    expect(localStorage.getItem(ANIMALS_STORAGE_KEY)).toContain('"name":"Momo"');
  });

  test("uses Chinese-first copy for profile management", () => {
    render(<AnimalsManager initialAnimals={[fixtureAnimals[0]]} />);

    expect(screen.getByRole("heading", { name: "個體資料管理" })).toBeInTheDocument();
    expect(screen.getByText("本機個體資料")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "新增個體" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "下載 CSV 範本" })).toBeInTheDocument();
    expect(screen.queryByText("Profile management")).not.toBeInTheDocument();
    expect(screen.queryByText("Save changes")).not.toBeInTheDocument();
  });

  test("deletes a profile after confirmation", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    render(<AnimalsManager initialAnimals={[fixtureAnimals[0]]} />);

    await user.click(screen.getByRole("button", { name: "刪除 Mochi" }));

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

    await user.type(screen.getByLabelText("CSV 匯入資料"), csv);
    await user.click(screen.getByRole("button", { name: "匯入 CSV" }));

    expect(screen.getByRole("heading", { name: "Luna" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "查看護照" })).toHaveAttribute("href", "/animals/luna");
    expect(screen.getByText("已匯入 1 筆個體資料")).toBeInTheDocument();
  });

  test("opens a new local profile form from the primary Add action", async () => {
    const user = userEvent.setup();
    render(<AnimalsManager initialAnimals={[]} />);

    await user.click(screen.getByRole("button", { name: "新增個體" }));

    expect(screen.getByRole("form", { name: "編輯個體資料" })).toBeInTheDocument();
    expect(screen.getByLabelText("名稱")).toHaveValue("");
    expect(screen.getByLabelText("物種")).toHaveValue("");
  });

  test("creates a new animal profile and persists it locally", async () => {
    const user = userEvent.setup();
    render(<AnimalsManager initialAnimals={[fixtureAnimals[0]]} />);

    await user.click(screen.getByRole("button", { name: "新增個體" }));
    const form = screen.getByRole("form", { name: "編輯個體資料" });
    await user.type(within(form).getByLabelText("名稱"), "蛇蛇");
    await user.type(within(form).getByLabelText("物種"), "球蟒");
    await user.click(screen.getByRole("button", { name: "儲存變更" }));

    expect(screen.getByRole("heading", { name: "蛇蛇" })).toBeInTheDocument();
    expect(localStorage.getItem(ANIMALS_STORAGE_KEY)).toContain('"id":"');
    expect(localStorage.getItem(ANIMALS_STORAGE_KEY)).toContain('"name":"蛇蛇"');
  });

  test("uploads a profile photo and saves it on the animal", async () => {
    const user = userEvent.setup();
    render(<AnimalsManager initialAnimals={[fixtureAnimals[0]]} />);

    await user.click(screen.getByRole("button", { name: "編輯 Mochi" }));
    await user.upload(
      screen.getByLabelText("上傳個體照片"),
      new File(["photo"], "mochi.png", { type: "image/png" }),
    );
    await screen.findByText("照片已選擇");
    await user.click(screen.getByRole("button", { name: "儲存變更" }));

    expect(localStorage.getItem(ANIMALS_STORAGE_KEY)).toContain('"photoUrl":"data:image/png;base64');
  });
});
