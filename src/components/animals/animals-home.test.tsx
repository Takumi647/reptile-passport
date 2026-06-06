import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, test } from "vitest";
import { LOG_RECORDS_STORAGE_KEY } from "@/lib/reptiles/log-records";
import type { Animal } from "@/lib/reptiles/types";
import { AnimalsHome } from "./animals-home";

const baseAnimal: Animal = {
  id: "mochi",
  name: "Mochi",
  species: "Ball Python",
  morph: "Normal",
  sex: "unknown",
  status: "active",
  photoUrl: null,
  acquiredDate: null,
  hatchDate: null,
  location: null,
  sireId: null,
  damId: null,
  clutchId: null,
  genes: [],
};

function buildAnimal(overrides: Partial<Animal> = {}): Animal {
  return {
    ...baseAnimal,
    ...overrides,
  };
}

describe("AnimalsHome", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("renders one-animal mode as a passport home", () => {
    render(<AnimalsHome animals={[baseAnimal]} />);

    expect(screen.getByRole("heading", { name: "Mochi" })).toBeInTheDocument();
    expect(screen.getByText("一般型 / 基因資訊未記錄")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "查看護照" })).toHaveAttribute("href", "/animals/mochi");
    expect(screen.queryByText(/Unknown/i)).not.toBeInTheDocument();
  });

  test("syncs one-animal care tiles from saved log records", () => {
    localStorage.setItem(
      LOG_RECORDS_STORAGE_KEY,
      JSON.stringify([
        makeRecord("feeding-1", "feeding", "2026-06-04", {
          "feeding-items": JSON.stringify([{ food: "跳跳", quantity: "1", unit: "隻" }]),
          "feeding-result": "ate",
        }),
        makeRecord("weight-1", "weight", "2026-05-01", {
          "weight-unit": "g",
          "weight-value": "125",
        }),
        makeRecord("weight-2", "weight", "2026-06-02", {
          "weight-unit": "g",
          "weight-value": "140",
        }),
        makeRecord("shed-1", "shed", "2026-06-03", {
          "shed-stage": "stuck",
        }),
        makeRecord("nori-feeding", "feeding", "2026-06-05", {
          "feeding-food": "別隻蛇的餌料",
        }, "nori"),
      ]),
    );

    render(<AnimalsHome animals={[baseAnimal]} />);

    expect(screen.getByText("最近餵食")).toBeInTheDocument();
    expect(screen.getByText("2026-06-04 · 1 隻 跳跳 · 已吃")).toBeInTheDocument();
    expect(screen.getByText("體重趨勢")).toBeInTheDocument();
    expect(screen.getByText("目前 140 g · +15 g")).toBeInTheDocument();
    expect(screen.getByText("蛻皮重點")).toBeInTheDocument();
    expect(screen.getByText("需追蹤：2026-06-03 · 卡皮/殘留")).toBeInTheDocument();
  });

  test("renders two or three animals as a comfortable overview", () => {
    render(
      <AnimalsHome
        animals={[
          baseAnimal,
          buildAnimal({ id: "nori", name: "Nori", species: "Corn Snake", status: "shedding" }),
        ]}
      />,
    );

    expect(screen.getByText("2 隻爬寵")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "開啟 Mochi" })).toHaveAttribute("href", "/animals/mochi");
    expect(screen.getByRole("link", { name: "替 Nori 新增紀錄" })).toHaveAttribute("href", "/log?animalId=nori");
  });

  test("renders collection cards with a single quick log action per animal", () => {
    const animals = Array.from({ length: 4 }, (_, index) =>
      buildAnimal({
        id: `animal-${index}`,
        name: `Animal ${index}`,
      }),
    );

    render(<AnimalsHome animals={animals} />);

    expect(screen.getByText("4 隻爬寵")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /開啟 Animal/ })).toHaveLength(4);
    expect(screen.getAllByRole("link", { name: /替 Animal/ })).toHaveLength(4);
  });
});

function makeRecord(
  id: string,
  recordType: "feeding" | "weight" | "shed",
  occurredOn: string,
  values: Record<string, string>,
  animalId = "mochi",
) {
  return {
    animalId,
    createdAt: `${occurredOn}T05:00:00.000Z`,
    id,
    occurredOn,
    recordType,
    values,
  };
}
