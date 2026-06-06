import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test } from "vitest";
import { ANIMALS_STORAGE_KEY } from "@/lib/reptiles/animal-storage";
import { fixtureAnimals } from "@/lib/reptiles/fixtures";
import { ManagedAnimalDetailPage } from "./managed-animal-detail-page";

describe("ManagedAnimalDetailPage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("uses the locally edited profile when it exists", async () => {
    localStorage.setItem(
      ANIMALS_STORAGE_KEY,
      JSON.stringify([{ ...fixtureAnimals[0], name: "Momo" }]),
    );

    render(
      <ManagedAnimalDetailPage
        animalId="mochi"
        initialAnimal={fixtureAnimals[0]}
        initialAnimals={fixtureAnimals}
      />,
    );

    expect(await screen.findByRole("heading", { name: "Momo" })).toBeInTheDocument();
  });

  test("shows a local missing state instead of server 404 for deleted or unknown local profiles", async () => {
    localStorage.setItem(ANIMALS_STORAGE_KEY, "[]");

    render(
      <ManagedAnimalDetailPage
        animalId="mochi"
        initialAnimal={fixtureAnimals[0]}
        initialAnimals={fixtureAnimals}
      />,
    );

    expect(await screen.findByRole("heading", { name: "找不到個體資料" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "回到個體" })).toHaveAttribute("href", "/animals");
  });

  test("uploads an animal photo from the detail page and persists it", async () => {
    const user = userEvent.setup();
    render(
      <ManagedAnimalDetailPage
        animalId="mochi"
        initialAnimal={fixtureAnimals[0]}
        initialAnimals={fixtureAnimals}
      />,
    );

    await user.upload(
      screen.getByLabelText("上傳照片"),
      new File(["photo"], "mochi.png", { type: "image/png" }),
    );

    expect(await screen.findByText("照片已更新")).toBeInTheDocument();
    expect(localStorage.getItem(ANIMALS_STORAGE_KEY)).toContain('"photoUrl":"data:image/png;base64');
  });

  test("adds self and parent genetics and keeps the summary linked", async () => {
    const user = userEvent.setup();
    render(
      <ManagedAnimalDetailPage
        animalId="mochi"
        initialAnimal={fixtureAnimals[0]}
        initialAnimals={fixtureAnimals}
      />,
    );

    const genetics = screen.getByRole("tabpanel", { name: "基因" });
    await user.type(within(genetics).getByLabelText("新增自身基因"), "Pastel");
    await user.selectOptions(within(genetics).getByLabelText("基因類型"), "het");
    await user.click(within(genetics).getByRole("button", { name: "新增自身基因" }));

    expect((await within(genetics).findAllByText("Normal / 淡彩 / Pastel")).length).toBeGreaterThan(0);

    await user.type(within(genetics).getByLabelText("新增父系基因"), "Banana");
    await user.click(within(genetics).getByRole("button", { name: "新增父系基因" }));
    await user.selectOptions(within(genetics).getByLabelText("母系個體"), "nori");

    expect(await within(genetics).findByText("父系基因")).toBeInTheDocument();
    expect(genetics).toHaveTextContent("Banana");
    expect(genetics).toHaveTextContent("母系基因");
    expect(genetics).toHaveTextContent("Amel");
    expect(localStorage.getItem(ANIMALS_STORAGE_KEY)).toContain('"name":"Pastel"');
    expect(localStorage.getItem(ANIMALS_STORAGE_KEY)).toContain('"sire"');
    expect(localStorage.getItem(ANIMALS_STORAGE_KEY)).toContain('"damId":"nori"');
  });

  test("records bilingual recessive het genes with inheritance mode", async () => {
    const user = userEvent.setup();
    render(
      <ManagedAnimalDetailPage
        animalId="mochi"
        initialAnimal={fixtureAnimals[0]}
        initialAnimals={fixtureAnimals}
      />,
    );

    const genetics = screen.getByRole("tabpanel", { name: "基因" });
    await user.type(within(genetics).getByLabelText("新增自身基因"), "Albino");
    await user.selectOptions(within(genetics).getByLabelText("基因類型"), "het");
    await user.selectOptions(within(genetics).getByLabelText("遺傳模式"), "recessive");
    await user.click(within(genetics).getByRole("button", { name: "新增自身基因" }));

    expect((await within(genetics).findAllByText("Normal / 白化 / Albino")).length).toBeGreaterThan(0);
    expect(genetics).toHaveTextContent("隱性");
    expect(localStorage.getItem(ANIMALS_STORAGE_KEY)).toContain('"inheritance":"recessive"');
  });

  test("warns when a hidden gene is recorded as dominant or incomplete dominant", async () => {
    const user = userEvent.setup();
    render(
      <ManagedAnimalDetailPage
        animalId="mochi"
        initialAnimal={fixtureAnimals[0]}
        initialAnimals={fixtureAnimals}
      />,
    );

    const genetics = screen.getByRole("tabpanel", { name: "基因" });
    await user.type(within(genetics).getByLabelText("新增自身基因"), "Spider");
    await user.selectOptions(within(genetics).getByLabelText("基因類型"), "het");
    await user.selectOptions(within(genetics).getByLabelText("遺傳模式"), "incomplete_dominant");
    await user.click(within(genetics).getByRole("button", { name: "新增自身基因" }));

    const warning = await within(genetics).findByText("不完全顯性通常一份就會表現；如果外觀看起來普通，請確認這筆 het/possible het 資料。");
    expect(warning).toHaveClass("text-red-700");
  });

  test("adds breeding events on the breeding tab", async () => {
    const user = userEvent.setup();
    render(
      <ManagedAnimalDetailPage
        animalId="mochi"
        initialAnimal={fixtureAnimals[0]}
        initialAnimals={fixtureAnimals}
      />,
    );

    const breeding = screen.getByRole("tabpanel", { name: "繁殖" });
    await user.selectOptions(within(breeding).getByLabelText("事件類型"), "pairing");
    await user.type(within(breeding).getByLabelText("日期"), "2026-06-06");
    await user.selectOptions(within(breeding).getByLabelText("對象"), "nori");
    await user.type(within(breeding).getByLabelText("備註"), "首次配對");
    await user.click(within(breeding).getByRole("button", { name: "新增繁殖紀錄" }));

    expect(await within(breeding).findByText("2026-06-06 · 配對 · Nori")).toBeInTheDocument();
    expect(breeding).toHaveTextContent("首次配對");
    expect(localStorage.getItem(ANIMALS_STORAGE_KEY)).toContain('"breedingEvents"');
  });

  test("uploads and removes animal files from the files tab", async () => {
    const user = userEvent.setup();
    render(
      <ManagedAnimalDetailPage
        animalId="mochi"
        initialAnimal={fixtureAnimals[0]}
        initialAnimals={fixtureAnimals}
      />,
    );

    const files = screen.getByRole("tabpanel", { name: "檔案" });
    await user.selectOptions(within(files).getByLabelText("附件類型"), "purchase");
    await user.type(within(files).getByLabelText("附件備註"), "購買來源截圖");
    await user.upload(
      within(files).getByLabelText("選擇附件"),
      new File(["origin"], "mochi-origin.pdf", { type: "application/pdf" }),
    );
    await user.click(within(files).getByRole("button", { name: "新增附件" }));

    expect(await within(files).findByText("mochi-origin.pdf")).toBeInTheDocument();
    expect(files).toHaveTextContent("購買證明");
    expect(files).toHaveTextContent("購買來源截圖");
    expect(localStorage.getItem(ANIMALS_STORAGE_KEY)).toContain('"attachments"');
    expect(localStorage.getItem(ANIMALS_STORAGE_KEY)).toContain("mochi-origin.pdf");

    await user.click(within(files).getByRole("button", { name: "刪除 mochi-origin.pdf" }));

    expect(within(files).queryByText("mochi-origin.pdf")).not.toBeInTheDocument();
    expect(localStorage.getItem(ANIMALS_STORAGE_KEY)).not.toContain("mochi-origin.pdf");
  });
});
