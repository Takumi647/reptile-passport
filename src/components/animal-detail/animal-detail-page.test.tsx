import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { fixtureAnimals } from "@/lib/reptiles/fixtures";
import { LEGACY_LOG_DRAFTS_STORAGE_KEY, LOG_RECORDS_STORAGE_KEY } from "@/lib/reptiles/log-records";
import type { RecordTypeId } from "@/lib/reptiles/types";
import { AnimalDetailPage } from "./animal-detail-page";

describe("AnimalDetailPage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("renders the approved tab order and neutral unknown copy", () => {
    render(<AnimalDetailPage animal={fixtureAnimals[0]} />);

    expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual([
      "護照",
      "時間軸",
      "基因",
      "繁殖",
      "檔案",
    ]);
    expect(screen.getAllByText("父系未記錄").length).toBeGreaterThan(0);
    expect(screen.getAllByText("母系未記錄").length).toBeGreaterThan(0);
    expect(screen.getAllByText("一般型 / 基因資訊未記錄").length).toBeGreaterThan(0);
    expect(screen.queryByText(/Unknown/i)).not.toBeInTheDocument();
  });

  test("renders structured genetics and breeding placeholders for MVP scope", () => {
    render(<AnimalDetailPage animal={fixtureAnimals[0]} />);

    const genetics = screen.getByRole("tabpanel", { name: "基因" });
    expect(within(genetics).getByText("基因摘要")).toBeInTheDocument();
    expect(within(genetics).getByText("證據狀態")).toBeInTheDocument();
    expect(genetics).toHaveTextContent("目前先提供 MVP 機率預覽");

    const breeding = screen.getByRole("tabpanel", { name: "繁殖" });
    expect(within(breeding).getByText("繁殖狀態")).toBeInTheDocument();
    expect(within(breeding).getByText("親代關係")).toBeInTheDocument();
    expect(breeding).toHaveTextContent("尚未建立配對");
  });

  test("keeps the self genetics form responsive inside narrow detail panels", () => {
    render(<AnimalDetailPage animal={fixtureAnimals[0]} />);

    const genetics = screen.getByRole("tabpanel", { name: "基因" });
    const selfGeneForm = within(genetics).getByRole("form", { name: "新增自身基因表單" });

    expect(selfGeneForm).toHaveClass("grid-cols-1");
    expect(selfGeneForm).toHaveClass("md:grid-cols-2");
    expect(selfGeneForm).not.toHaveClass("sm:grid-cols-[minmax(0,1fr)_140px_150px_auto]");
    expect(within(selfGeneForm).getByRole("button", { name: "新增自身基因" })).toHaveClass(
      "md:col-span-2",
    );
  });

  test("previews offspring probabilities from sire and dam genetics", async () => {
    const user = userEvent.setup();
    render(
      <AnimalDetailPage
        animal={{
          ...fixtureAnimals[0],
          species: "Hognose Snake",
        }}
      />,
    );

    const genetics = screen.getByRole("tabpanel", { name: "基因" });
    await user.selectOptions(within(genetics).getByLabelText("父系預覽基因"), "amelanistic");
    await user.selectOptions(within(genetics).getByLabelText("父系預覽狀態"), "visual");
    await user.click(within(genetics).getByRole("button", { name: "加入父系" }));
    await user.selectOptions(within(genetics).getByLabelText("母系預覽基因"), "arctic");
    await user.selectOptions(within(genetics).getByLabelText("母系預覽狀態"), "visual");
    await user.click(within(genetics).getByRole("button", { name: "加入母系" }));

    expect(within(genetics).getAllByText("1/2 (50%)")).toHaveLength(2);
    expect(within(genetics).getByText("Arctic Het Amelanistic")).toBeInTheDocument();
    expect(within(genetics).getAllByText("Het Amelanistic").length).toBeGreaterThan(0);
  });

  test("shows bilingual trait names and red risk warnings for risky genes", async () => {
    const user = userEvent.setup();
    render(<AnimalDetailPage animal={fixtureAnimals[0]} />);

    const genetics = screen.getByRole("tabpanel", { name: "基因" });
    expect(within(genetics).getAllByRole("option", { name: "白化 / Albino" }).length).toBeGreaterThanOrEqual(2);

    await user.selectOptions(within(genetics).getByLabelText("父系預覽基因"), "spider");
    await user.selectOptions(within(genetics).getByLabelText("父系預覽狀態"), "visual");
    await user.click(within(genetics).getByRole("button", { name: "加入父系" }));

    expect(within(genetics).getByText("蜘蛛 / Spider · 可視")).toBeInTheDocument();
    const warning = within(genetics).getByText("搖頭隱憂：這個基因可能有神經性搖頭問題。");
    expect(warning).toHaveClass("text-red-700");
  });

  test("auto-loads sire and dam profile genes into the offspring preview", () => {
    const child = {
      ...fixtureAnimals[0],
      sireId: "sire-profile",
      damId: "dam-profile",
    };
    const sire = {
      ...fixtureAnimals[0],
      id: "sire-profile",
      name: "Sire",
      genes: [
        {
          confidence: "documented" as const,
          evidenceFileIds: [],
          id: "sire-albino",
          kind: "visible" as const,
          name: "Albino",
        },
      ],
    };
    const dam = {
      ...fixtureAnimals[0],
      id: "dam-profile",
      name: "Dam",
      genes: [
        {
          confidence: "documented" as const,
          evidenceFileIds: [],
          id: "dam-spider",
          kind: "visible" as const,
          name: "Spider",
        },
      ],
    };

    render(<AnimalDetailPage animal={child} animals={[child, sire, dam]} />);

    const genetics = screen.getByRole("tabpanel", { name: "基因" });
    expect(genetics).toHaveTextContent("已從父系 Sire 帶入 1 個基因");
    expect(genetics).toHaveTextContent("已從母系 Dam 帶入 1 個基因");
    expect(genetics).toHaveTextContent("蜘蛛 / Spider Het 白化 / Albino");
    expect(genetics).toHaveTextContent("搖頭隱憂：這個基因可能有神經性搖頭問題。");
  });

  test("offers an explicit path back to the animals list", () => {
    render(<AnimalDetailPage animal={fixtureAnimals[0]} />);

    expect(screen.getByRole("link", { name: "回到個體" })).toHaveAttribute("href", "/animals");
  });

  test("highlights the timeline panel when the timeline tab is selected", async () => {
    const user = userEvent.setup();
    render(<AnimalDetailPage animal={fixtureAnimals[0]} />);

    await user.click(screen.getByRole("tab", { name: "時間軸" }));

    expect(screen.getByRole("tab", { name: "時間軸" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel", { name: "時間軸" })).toHaveClass("detail-panel-highlight");
  });

  test("shows saved log records in the timeline with a next-record entry point", () => {
    localStorage.setItem(
      LOG_RECORDS_STORAGE_KEY,
      JSON.stringify([
        {
          animalId: "mochi",
          createdAt: "2026-06-05T05:00:00.000Z",
          id: "record-1",
          occurredOn: "2026-04-13",
          recordType: "weight",
          values: {
            "weight-date": "2026-04-13",
            "weight-unit": "g",
            "weight-value": "125",
          },
        },
        {
          animalId: "nori",
          createdAt: "2026-06-05T05:10:00.000Z",
          id: "record-2",
          occurredOn: "2026-04-14",
          recordType: "shed",
          values: {
            "shed-date": "2026-04-14",
          },
        },
      ]),
    );

    render(<AnimalDetailPage animal={fixtureAnimals[0]} />);

    const timeline = screen.getByRole("tabpanel", { name: "時間軸" });
    expect(timeline).toHaveTextContent("2026-04-13");
    expect(timeline).toHaveTextContent("體重");
    expect(timeline).toHaveTextContent("125 g");
    expect(timeline).not.toHaveTextContent("2026-04-14");
    expect(within(timeline).getByRole("link", { name: "新增紀錄" })).toHaveAttribute(
      "href",
      "/log?animalId=mochi",
    );
  });

  test("keeps legacy saved drafts visible in the timeline during migration", () => {
    localStorage.setItem(
      LEGACY_LOG_DRAFTS_STORAGE_KEY,
      JSON.stringify([
        {
          animalId: "mochi",
          createdAt: "2026-06-05T05:00:00.000Z",
          id: "draft-1",
          recordType: "feeding",
          values: {
            "feeding-date": "2026-04-13",
            "feeding-food": "小白鼠",
            "feeding-result": "ate",
          },
        },
      ]),
    );

    render(<AnimalDetailPage animal={fixtureAnimals[0]} />);

    const timeline = screen.getByRole("tabpanel", { name: "時間軸" });
    expect(timeline).toHaveTextContent("2026-04-13");
    expect(timeline).toHaveTextContent("餵食");
    expect(timeline).toHaveTextContent("小白鼠 · 已吃");
  });

  test("filters timeline records by record type and keeps overview available", async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      LOG_RECORDS_STORAGE_KEY,
      JSON.stringify([
        makeRecord("feeding-1", "feeding", "2026-04-13", {
          "feeding-items": JSON.stringify([
            { food: "跳跳", quantity: "1", unit: "隻" },
            { food: "微毛乳鼠", quantity: "2", unit: "隻" },
          ]),
          "feeding-date": "2026-04-13",
          "feeding-result": "ate",
        }),
        makeRecord("weight-1", "weight", "2026-04-14", {
          "weight-date": "2026-04-14",
          "weight-unit": "g",
          "weight-value": "125",
        }),
        makeRecord("cleaning-1", "cleaning", "2026-04-15", {
          "cleaning-date": "2026-04-15",
          "cleaning-type": "water",
        }),
      ]),
    );

    render(<AnimalDetailPage animal={fixtureAnimals[0]} />);

    const timeline = screen.getByRole("tabpanel", { name: "時間軸" });
    expect(timeline).toHaveTextContent("1 隻 跳跳 + 2 隻 微毛乳鼠");
    expect(timeline).toHaveTextContent("125 g");
    expect(timeline).toHaveTextContent("換水");

    await user.click(within(timeline).getByRole("button", { name: "只看餵食" }));

    expect(timeline).toHaveTextContent("1 隻 跳跳 + 2 隻 微毛乳鼠");
    expect(timeline).not.toHaveTextContent("125 g");
    expect(timeline).not.toHaveTextContent("2026-04-14");
    expect(timeline).not.toHaveTextContent("2026-04-15");

    await user.click(within(timeline).getByRole("button", { name: "總覽" }));

    expect(timeline).toHaveTextContent("1 隻 跳跳 + 2 隻 微毛乳鼠");
    expect(timeline).toHaveTextContent("125 g");
    expect(timeline).toHaveTextContent("換水");
  });

  test("keeps long timeline overviews compact until the user expands them", async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      LOG_RECORDS_STORAGE_KEY,
      JSON.stringify(
        Array.from({ length: 6 }, (_, index) =>
          makeRecord(`waste-${index + 1}`, "waste", `2026-06-${String(index + 1).padStart(2, "0")}`, {
            "waste-condition": "normal",
            "waste-type": "urate",
          }),
        ),
      ),
    );

    render(<AnimalDetailPage animal={fixtureAnimals[0]} />);
    const timeline = screen.getByRole("tabpanel", { name: "時間軸" });

    expect(timeline).toHaveTextContent("2026-06-06");
    expect(timeline).not.toHaveTextContent("2026-06-01");
    expect(within(timeline).getByRole("button", { name: "顯示全部 6 筆" })).toBeInTheDocument();

    await user.click(within(timeline).getByRole("button", { name: "顯示全部 6 筆" }));

    expect(timeline).toHaveTextContent("2026-06-01");
    expect(within(timeline).getByRole("button", { name: "收合紀錄" })).toBeInTheDocument();
  });

  test("shows a weight trend chart when viewing weight records", async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      LOG_RECORDS_STORAGE_KEY,
      JSON.stringify([
        makeRecord("weight-1", "weight", "2026-04-13", {
          "weight-date": "2026-04-13",
          "weight-unit": "g",
          "weight-value": "125",
        }),
        makeRecord("weight-2", "weight", "2026-04-20", {
          "weight-date": "2026-04-20",
          "weight-unit": "g",
          "weight-value": "140",
        }),
      ]),
    );

    render(<AnimalDetailPage animal={fixtureAnimals[0]} />);
    const timeline = screen.getByRole("tabpanel", { name: "時間軸" });

    await user.click(within(timeline).getByRole("button", { name: "只看體重" }));

    expect(within(timeline).getByRole("img", { name: "體重趨勢圖" })).toBeInTheDocument();
    expect(timeline).toHaveTextContent("2026-04-13");
    expect(timeline).toHaveTextContent("125 g");
    expect(timeline).toHaveTextContent("2026-04-20");
    expect(timeline).toHaveTextContent("140 g");
  });

  test("deletes an individual timeline record after confirmation", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    localStorage.setItem(
      LOG_RECORDS_STORAGE_KEY,
      JSON.stringify([
        makeRecord("weight-1", "weight", "2026-04-13", {
          "weight-date": "2026-04-13",
          "weight-unit": "g",
          "weight-value": "125",
        }),
      ]),
    );

    render(<AnimalDetailPage animal={fixtureAnimals[0]} />);
    const timeline = screen.getByRole("tabpanel", { name: "時間軸" });

    await user.click(within(timeline).getByRole("button", { name: "刪除體重 2026-04-13" }));

    expect(timeline).not.toHaveTextContent("125 g");
    expect(JSON.parse(localStorage.getItem(LOG_RECORDS_STORAGE_KEY) ?? "[]")).toEqual([]);
  });

  test("exposes an edit action for every timeline record type", async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      LOG_RECORDS_STORAGE_KEY,
      JSON.stringify([
        makeRecord("feeding-1", "feeding", "2026-04-13", {
          "feeding-date": "2026-04-13",
          "feeding-result": "ate",
        }),
        makeRecord("weight-1", "weight", "2026-04-14", {
          "weight-date": "2026-04-14",
          "weight-unit": "g",
          "weight-value": "125",
        }),
        makeRecord("length-1", "length", "2026-04-15", {
          "length-date": "2026-04-15",
          "length-unit": "cm",
          "length-value": "82",
        }),
        makeRecord("waste-1", "waste", "2026-04-16", {
          "waste-condition": "normal",
          "waste-date": "2026-04-16",
          "waste-type": "feces",
        }),
        makeRecord("shed-1", "shed", "2026-04-17", {
          "shed-complete": "complete",
          "shed-date": "2026-04-17",
        }),
        makeRecord("cleaning-1", "cleaning", "2026-04-18", {
          "cleaning-date": "2026-04-18",
          "cleaning-type": "water",
        }),
        makeRecord("health-1", "health", "2026-04-19", {
          "health-date": "2026-04-19",
          "health-severity": "watch",
          "health-summary": "正常活動",
        }),
      ]),
    );

    render(<AnimalDetailPage animal={fixtureAnimals[0]} />);
    const timeline = screen.getByRole("tabpanel", { name: "時間軸" });
    await user.click(within(timeline).getByRole("button", { name: "顯示全部 7 筆" }));

    for (const [label, date] of [
      ["餵食", "2026-04-13"],
      ["體重", "2026-04-14"],
      ["體長", "2026-04-15"],
      ["排泄", "2026-04-16"],
      ["蛻皮", "2026-04-17"],
      ["清潔/換水", "2026-04-18"],
      ["健康觀察", "2026-04-19"],
    ]) {
      expect(within(timeline).getByRole("button", { name: `編輯${label} ${date}` })).toBeInTheDocument();
    }
  });

  test("edits a timeline weight record in place and persists the update", async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      LOG_RECORDS_STORAGE_KEY,
      JSON.stringify([
        makeRecord("weight-1", "weight", "2026-04-13", {
          "weight-date": "2026-04-13",
          "weight-unit": "g",
          "weight-value": "125",
        }),
      ]),
    );

    render(<AnimalDetailPage animal={fixtureAnimals[0]} />);
    const timeline = screen.getByRole("tabpanel", { name: "時間軸" });

    await user.click(within(timeline).getByRole("button", { name: "編輯體重 2026-04-13" }));
    await user.clear(screen.getByLabelText("重量"));
    await user.type(screen.getByLabelText("重量"), "140");
    await user.selectOptions(screen.getByLabelText("單位"), "kg");
    await user.click(screen.getByRole("button", { name: "儲存修改" }));

    expect(timeline).toHaveTextContent("140 kg");
    expect(timeline).toHaveTextContent("已更新體重 2026-04-13");

    const records = JSON.parse(localStorage.getItem(LOG_RECORDS_STORAGE_KEY) ?? "[]");
    expect(records).toHaveLength(1);
    expect(records[0]).toMatchObject({
      id: "weight-1",
      occurredOn: "2026-04-13",
      values: {
        "weight-date": "2026-04-13",
        "weight-unit": "kg",
        "weight-value": "140",
      },
    });
  });

  test("shows and edits shed stage records in the timeline", async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      LOG_RECORDS_STORAGE_KEY,
      JSON.stringify([
        makeRecord("shed-1", "shed", "2026-04-13", {
          "shed-date": "2026-04-13",
          "shed-stage": "cloudy",
        }),
      ]),
    );

    render(<AnimalDetailPage animal={fixtureAnimals[0]} />);
    const timeline = screen.getByRole("tabpanel", { name: "時間軸" });

    expect(timeline).toHaveTextContent("矇眼");

    await user.click(within(timeline).getByRole("button", { name: "編輯蛻皮 2026-04-13" }));
    expect(screen.getByLabelText("蛻皮階段")).toHaveValue("cloudy");
    await user.selectOptions(screen.getByLabelText("蛻皮階段"), "complete");
    await user.click(screen.getByRole("button", { name: "儲存修改" }));

    expect(timeline).toHaveTextContent("完整蛻皮");

    const records = JSON.parse(localStorage.getItem(LOG_RECORDS_STORAGE_KEY) ?? "[]");
    expect(records).toHaveLength(1);
    expect(records[0]).toMatchObject({
      id: "shed-1",
      values: {
        "shed-date": "2026-04-13",
        "shed-stage": "complete",
      },
    });
  });

  test("removes exact duplicate records for the current animal", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const duplicate = makeRecord("weight-1", "weight", "2026-04-13", {
      "weight-date": "2026-04-13",
      "weight-unit": "g",
      "weight-value": "125",
    });
    localStorage.setItem(
      LOG_RECORDS_STORAGE_KEY,
      JSON.stringify([
        duplicate,
        { ...duplicate, id: "weight-duplicate" },
        makeRecord("weight-2", "weight", "2026-04-20", {
          "weight-date": "2026-04-20",
          "weight-unit": "g",
          "weight-value": "140",
        }),
      ]),
    );

    render(<AnimalDetailPage animal={fixtureAnimals[0]} />);
    const timeline = screen.getByRole("tabpanel", { name: "時間軸" });

    await user.click(within(timeline).getByRole("button", { name: "清除 1 筆重複紀錄" }));

    expect(timeline).toHaveTextContent("已清除 1 筆重複紀錄");
    const records = JSON.parse(localStorage.getItem(LOG_RECORDS_STORAGE_KEY) ?? "[]");
    expect(records).toHaveLength(2);
    expect(records.map((record: { id: string }) => record.id)).toEqual(["weight-1", "weight-2"]);
  });
});

function makeRecord(
  id: string,
  recordType: RecordTypeId,
  occurredOn: string,
  values: Record<string, string>,
) {
  return {
    animalId: "mochi",
    createdAt: `${occurredOn}T05:00:00.000Z`,
    id,
    occurredOn,
    recordType,
    values,
  };
}
