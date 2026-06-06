"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { ChangeEvent, FormEvent, InputHTMLAttributes, ReactNode } from "react";
import {
  ArrowLeft,
  Camera,
  ClipboardList,
  Droplets,
  FileText,
  HeartPulse,
  ListFilter,
  Pencil,
  Plus,
  Ruler,
  Scale,
  Share2,
  Sparkles,
  Trash2,
  TrendingUp,
  Utensils,
} from "lucide-react";
import { formatGeneticsSummary, formatLineageLabel } from "@/lib/reptiles/copy";
import {
  calculateOffspringOutcomes,
  formatProbability,
  type GeneticInheritanceMode,
  type GeneticParentSelection,
  type GeneticParentState,
} from "@/lib/reptiles/genetic-calculator";
import { readFileAsDataUrl } from "@/lib/reptiles/photo-files";
import {
  deleteDuplicateLogRecordsForAnimal,
  deleteLogRecord,
  parseLogRecordsSnapshot,
  readLogRecordsSnapshot,
  subscribeToLogRecords,
  type LogRecord,
  updateLogRecord,
} from "@/lib/reptiles/log-records";
import { recordTypes } from "@/lib/reptiles/record-types";
import { legacyShedCompleteToStage, shedStageOptions } from "@/lib/reptiles/shed-stages";
import {
  displayTraitName,
  findTraitByName,
  getTraitCatalogForSpecies,
  getTraitRiskWarnings,
  type ReptileTraitDefinition,
} from "@/lib/reptiles/trait-library";
import type {
  Animal,
  AnimalAttachmentKind,
  BreedingEventType,
  EvidenceSource,
  GeneKind,
  GeneRecord,
} from "@/lib/reptiles/types";
import { AnimalTabs } from "./animal-tabs";

const detailSectionIds = new Set(["passport", "timeline", "genetics", "breeding", "files"]);
type TimelineFilter = "all" | LogRecord["recordType"];
const timelinePreviewLimit = 5;
const geneKindOptions: Array<[GeneKind, string]> = [
  ["visible", "可視"],
  ["het", "het"],
  ["possible_het", "possible het"],
];
const evidenceOptions: Array<[EvidenceSource, string]> = [
  ["not_recorded", "尚未記錄"],
  ["seller_reported", "賣家提供"],
  ["documented", "文件證明"],
  ["proved_by_breeding", "繁殖證明"],
  ["inferred", "推定"],
];
const inheritanceOptions: Array<[GeneticInheritanceMode, string]> = [
  ["recessive", "隱性"],
  ["dominant", "顯性"],
  ["incomplete_dominant", "不完全顯性"],
];
const breedingEventOptions: Array<[BreedingEventType, string]> = [
  ["pairing", "配對"],
  ["laying", "產卵/生產"],
  ["hatching", "孵化"],
  ["first-feeding", "子代首次餵食"],
  ["note", "備註"],
];
const attachmentKindOptions: Array<[AnimalAttachmentKind, string]> = [
  ["photo", "照片"],
  ["shed", "蛻皮照片"],
  ["health", "健康紀錄"],
  ["purchase", "購買證明"],
  ["genetics", "基因/血統證明"],
  ["vet", "獸醫資料"],
  ["other", "其他附件"],
];

export function AnimalDetailPage({
  animal,
  animals = [animal],
  onUpdateAnimal,
}: {
  animal: Animal;
  animals?: Animal[];
  onUpdateAnimal?: (animal: Animal) => void;
}) {
  const [activeSection, setActiveSection] = useState("passport");
  const [highlightedSection, setHighlightedSection] = useState<string | null>(null);
  const [photoMessage, setPhotoMessage] = useState<string | null>(null);
  const highlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recordSnapshot = useSyncExternalStore(subscribeToLogRecords, readLogRecordsSnapshot, () => null);
  const timelineRecords = useMemo(
    () =>
      parseLogRecordsSnapshot(recordSnapshot)
        .filter((record) => record.animalId === animal.id)
        .sort((a, b) => b.occurredOn.localeCompare(a.occurredOn) || b.createdAt.localeCompare(a.createdAt)),
    [animal.id, recordSnapshot],
  );

  useEffect(() => {
    const syncHashSection = () => {
      const sectionId = window.location.hash.replace("#", "");
      if (!detailSectionIds.has(sectionId)) return;

      setActiveSection(sectionId);
      setHighlightedSection(sectionId);

      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
      highlightTimerRef.current = setTimeout(() => {
        setHighlightedSection((current) => (current === sectionId ? null : current));
      }, 1400);
    };

    syncHashSection();
    window.addEventListener("hashchange", syncHashSection);

    return () => {
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
      window.removeEventListener("hashchange", syncHashSection);
    };
  }, []);

  function handleSectionSelect(sectionId: string) {
    setActiveSection(sectionId);
    setHighlightedSection(sectionId);

    const target = document.getElementById(sectionId);
    target?.scrollIntoView?.({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", `#${sectionId}`);

    if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    highlightTimerRef.current = setTimeout(() => {
      setHighlightedSection((current) => (current === sectionId ? null : current));
    }, 1400);
  }

  function updateAnimal(patch: Partial<Animal>) {
    onUpdateAnimal?.({ ...animal, ...patch });
  }

  async function handlePhotoUpload(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    const photoUrl = await readFileAsDataUrl(file);
    updateAnimal({ photoUrl });
    setPhotoMessage("照片已更新");
    input.value = "";
  }

  return (
    <article className="space-y-5">
      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <PassportPhoto animal={animal} />
        <div className="space-y-4 p-5">
          <div>
            <Link
              className="mb-4 inline-flex min-h-10 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900"
              href="/animals"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              回到個體
            </Link>
            <p className="text-sm font-medium text-teal-700">{animal.species}</p>
            <h1 className="mt-1 text-3xl font-semibold text-slate-950">{animal.name}</h1>
            <p className="mt-2 leading-7 text-slate-700">{formatGeneticsSummary(animal)}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              className="inline-flex min-h-11 items-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-medium text-white transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900"
              href={`/log?animalId=${animal.id}`}
            >
              <ClipboardList aria-hidden="true" className="size-4" />
              新增紀錄
            </Link>
            <label
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-slate-300 px-4 text-sm font-medium text-slate-900 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900"
            >
              <Camera aria-hidden="true" className="size-4" />
              上傳照片
              <input
                accept="image/*"
                aria-label="上傳照片"
                className="sr-only"
                onChange={handlePhotoUpload}
                type="file"
              />
            </label>
            <Link
              className="inline-flex min-h-11 items-center gap-2 rounded-md border border-slate-300 px-4 text-sm font-medium text-slate-900 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900"
              href={`/share/${animal.id}`}
            >
              <Share2 aria-hidden="true" className="size-4" />
              分享
            </Link>
          </div>
          {photoMessage ? <p className="text-sm font-medium text-teal-700">{photoMessage}</p> : null}
        </div>
      </section>

      <AnimalTabs activeSection={activeSection} onSelectSection={handleSectionSelect} />

      <section className="grid gap-3 md:grid-cols-2">
        <DetailPanel highlighted={highlightedSection === "passport"} id="passport" title="護照">
          <InfoLine label="位置" value={animal.location ?? "位置未設定"} />
          <InfoLine label="父系" value={formatLineageLabel("sire", animal.sireId)} />
          <InfoLine label="母系" value={formatLineageLabel("dam", animal.damId)} />
          <InfoLine label="窩次" value={formatLineageLabel("clutch", animal.clutchId)} />
        </DetailPanel>

        <DetailPanel highlighted={highlightedSection === "timeline"} id="timeline" title="時間軸">
          <TimelineContent animalId={animal.id} records={timelineRecords} />
        </DetailPanel>

        <DetailPanel highlighted={highlightedSection === "genetics"} id="genetics" title="基因">
          <GeneticsEditor animal={animal} animals={animals} onUpdateAnimal={updateAnimal} />
        </DetailPanel>

        <DetailPanel highlighted={highlightedSection === "breeding"} id="breeding" title="繁殖">
          <BreedingEditor animal={animal} animals={animals} onUpdateAnimal={updateAnimal} />
        </DetailPanel>

        <DetailPanel highlighted={highlightedSection === "files"} id="files" title="檔案" wide>
          <FilesCenter animal={animal} onUpdateAnimal={updateAnimal} />
        </DetailPanel>
      </section>
    </article>
  );
}

function FilesCenter({
  animal,
  onUpdateAnimal,
}: {
  animal: Animal;
  onUpdateAnimal: (patch: Partial<Animal>) => void;
}) {
  const attachments = animal.attachments ?? [];
  const [message, setMessage] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  async function addAttachment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (!selectedFile) {
      setMessage("請先選擇附件");
      return;
    }

    const dataUrl = await readFileAsDataUrl(selectedFile);
    const nextAttachment = {
      createdAt: new Date().toISOString(),
      dataUrl,
      id: createLocalId("file"),
      kind: String(data.get("attachment-kind") ?? "other") as AnimalAttachmentKind,
      linkedRecordId: null,
      mimeType: selectedFile.type || "application/octet-stream",
      name: selectedFile.name,
      note: nullableFormValue(data.get("attachment-note")) ?? "",
    };

    onUpdateAnimal({ attachments: [nextAttachment, ...attachments] });
    setMessage("附件已新增");
    setSelectedFile(null);
    form.reset();
  }

  function removeAttachment(attachmentId: string) {
    onUpdateAnimal({ attachments: attachments.filter((attachment) => attachment.id !== attachmentId) });
    setMessage("附件已刪除");
  }

  return (
    <div className="space-y-4">
      <form className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 md:grid-cols-[180px_minmax(0,1fr)_auto]" onSubmit={addAttachment}>
        <MiniSelect id="attachment-kind" label="附件類型" options={attachmentKindOptions} />
        <MiniField id="attachment-note" label="附件備註" placeholder="例如：購買來源、獸醫回診、父母證明" />
        <label className="grid gap-1 text-sm font-medium text-slate-700 md:col-span-2" htmlFor="attachment-file">
          選擇附件
          <input
            className="min-h-10 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950 file:mr-3 file:rounded-md file:border-0 file:bg-slate-950 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white"
            id="attachment-file"
            name="attachment-file"
            onChange={(event) => setSelectedFile(event.currentTarget.files?.[0] ?? null)}
            type="file"
          />
        </label>
        <button
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-medium text-white transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 md:self-end"
          type="submit"
        >
          <Plus aria-hidden="true" className="size-4" />
          新增附件
        </button>
      </form>

      {message ? <p className="text-sm font-medium text-teal-700">{message}</p> : null}

      {attachments.length > 0 ? (
        <ol className="grid gap-2">
          {attachments.map((attachment) => (
            <li
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3"
              key={attachment.id}
            >
              <div className="flex min-w-0 items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-teal-50 text-teal-800">
                  <FileText aria-hidden="true" className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="break-words font-medium text-slate-950">{attachment.name}</p>
                  <p className="mt-1 text-sm text-slate-600">
                    {labelAttachmentKind(attachment.kind)}
                    {attachment.note ? ` · ${attachment.note}` : ""}
                  </p>
                </div>
              </div>
              <button
                aria-label={`刪除 ${attachment.name}`}
                className="inline-flex min-h-10 items-center gap-2 rounded-md border border-red-200 px-3 text-sm font-medium text-red-700 transition hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-700"
                onClick={() => removeAttachment(attachment.id)}
                type="button"
              >
                <Trash2 aria-hidden="true" className="size-4" />
                刪除
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <p className="rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-600">
          尚未上傳文件。可以先放來源證明、獸醫資料、親代照片、基因證明或轉讓紀錄。
        </p>
      )}
    </div>
  );
}

function GeneticsEditor({
  animal,
  animals,
  onUpdateAnimal,
}: {
  animal: Animal;
  animals: Animal[];
  onUpdateAnimal: (patch: Partial<Animal>) => void;
}) {
  const parentOptions = animals.filter((candidate) => candidate.id !== animal.id);
  const sire = animals.find((candidate) => candidate.id === animal.sireId) ?? null;
  const dam = animals.find((candidate) => candidate.id === animal.damId) ?? null;
  const traitCatalog = getTraitCatalogForSpecies(animal.species);
  const lineageGeneNotes = normalizeLineageGenes(animal);
  const sireGenes = [...(sire?.genes ?? []), ...lineageGeneNotes.sire];
  const damGenes = [...(dam?.genes ?? []), ...lineageGeneNotes.dam];

  function addSelfGene(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("self-gene-name") ?? "").trim();
    if (!name) return;

    onUpdateAnimal({
      genes: [
        ...animal.genes,
        createGeneRecord(
          name,
          String(data.get("self-gene-kind") ?? "visible") as GeneKind,
          String(data.get("self-gene-inheritance") ?? "recessive") as GeneticInheritanceMode,
          String(data.get("self-gene-confidence") ?? "not_recorded") as EvidenceSource,
        ),
      ],
    });
    form.reset();
  }

  function addLineageGene(role: keyof ReturnType<typeof normalizeLineageGenes>, event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get(`${role}-gene-name`) ?? "").trim();
    if (!name) return;

    onUpdateAnimal({
      lineageGeneNotes: {
        ...lineageGeneNotes,
        [role]: [
          ...lineageGeneNotes[role],
          createGeneRecord(name, "visible", "recessive", "not_recorded"),
        ],
      },
    });
    form.reset();
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-2 text-sm">
        <InfoLine label="基因摘要" value={formatGeneticsSummary(animal)} />
        <InfoLine label="證據狀態" value={animal.genes.length > 0 ? "已建立基因條目" : "尚未新增基因證據"} />
      </div>

      <div className="grid gap-3 rounded-md border border-slate-200 bg-slate-50 p-3">
        <h3 className="text-sm font-semibold text-slate-950">自身基因</h3>
        <p className="text-sm leading-6 text-slate-600">{formatGeneticsSummary(animal)}</p>
        <GeneRecordList genes={animal.genes} traitCatalog={traitCatalog} />
        <form
          aria-label="新增自身基因表單"
          className="grid grid-cols-1 gap-3 md:grid-cols-2"
          onSubmit={addSelfGene}
        >
          <MiniField id="self-gene-name" label="新增自身基因" placeholder="例：Pastel" />
          <MiniSelect id="self-gene-kind" label="基因類型" options={geneKindOptions} />
          <MiniSelect id="self-gene-inheritance" label="遺傳模式" options={inheritanceOptions} />
          <MiniSelect id="self-gene-confidence" label="證據來源" options={evidenceOptions} />
          <button
            className="inline-flex min-h-10 items-center justify-center rounded-md bg-slate-950 px-3 text-sm font-medium text-white md:col-span-2"
            type="submit"
          >
            新增自身基因
          </button>
        </form>
      </div>

      <div className="grid gap-3 rounded-md border border-slate-200 bg-white p-3">
        <h3 className="text-sm font-semibold text-slate-950">父母與血系</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          <MiniSelect
            id="sire-id"
            label="父系個體"
            onChange={(value) => onUpdateAnimal({ sireId: value || null })}
            options={[["", "父系未記錄"], ...parentOptions.map((candidate) => [candidate.id, candidate.name] as [string, string])]}
            value={animal.sireId ?? ""}
          />
          <MiniSelect
            id="dam-id"
            label="母系個體"
            onChange={(value) => onUpdateAnimal({ damId: value || null })}
            options={[["", "母系未記錄"], ...parentOptions.map((candidate) => [candidate.id, candidate.name] as [string, string])]}
            value={animal.damId ?? ""}
          />
        </div>
        <InfoLine label="父系基因" value={formatGeneList(sireGenes, traitCatalog)} />
        <InfoLine label="母系基因" value={formatGeneList(damGenes, traitCatalog)} />
        <div className="grid gap-2 sm:grid-cols-2">
          <form className="grid gap-2" onSubmit={(event) => addLineageGene("sire", event)}>
            <MiniField id="sire-gene-name" label="新增父系基因" placeholder="例：Banana" />
            <button className="inline-flex min-h-10 items-center justify-center rounded-md border border-slate-300 px-3 text-sm font-medium text-slate-900" type="submit">
              新增父系基因
            </button>
          </form>
          <form className="grid gap-2" onSubmit={(event) => addLineageGene("dam", event)}>
            <MiniField id="dam-gene-name" label="新增母系基因" placeholder="例：Clown" />
            <button className="inline-flex min-h-10 items-center justify-center rounded-md border border-slate-300 px-3 text-sm font-medium text-slate-900" type="submit">
              新增母系基因
            </button>
          </form>
        </div>
      </div>

      <GeneticOutcomePreview animal={animal} animals={animals} />

      <p className="text-sm leading-6 text-slate-500">
        目前先提供 MVP 機率預覽；父母或 het 資訊未記錄時，系統會保留欄位但不推測血系。
      </p>
    </div>
  );
}

function BreedingEditor({
  animal,
  animals,
  onUpdateAnimal,
}: {
  animal: Animal;
  animals: Animal[];
  onUpdateAnimal: (patch: Partial<Animal>) => void;
}) {
  const partnerOptions = animals.filter((candidate) => candidate.id !== animal.id);
  const events = animal.breedingEvents ?? [];

  function addBreedingEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const date = String(data.get("breeding-date") ?? "").trim();
    if (!date) return;

    onUpdateAnimal({
      breedingEvents: [
        ...events,
        {
          date,
          eventType: String(data.get("breeding-event-type") ?? "pairing") as BreedingEventType,
          id: createLocalId("breeding"),
          notes: String(data.get("breeding-notes") ?? "").trim(),
          partnerId: nullableFormValue(data.get("breeding-partner")),
        },
      ],
    });
    form.reset();
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-2 text-sm">
        <InfoLine label="繁殖狀態" value={events.length > 0 ? `${events.length} 筆繁殖紀錄` : "尚未建立配對"} />
        <InfoLine
          label="親代關係"
          value={`${formatLineageLabel("sire", animal.sireId)} / ${formatLineageLabel("dam", animal.damId)}`}
        />
        <InfoLine label="窩次" value={formatLineageLabel("clutch", animal.clutchId)} />
      </div>

      <form className="grid gap-3 rounded-md border border-slate-200 bg-slate-50 p-3 sm:grid-cols-2" onSubmit={addBreedingEvent}>
        <MiniSelect id="breeding-event-type" label="事件類型" options={breedingEventOptions} />
        <MiniField id="breeding-date" label="日期" type="date" />
        <MiniSelect
          id="breeding-partner"
          label="對象"
          options={[["", "未指定"], ...partnerOptions.map((candidate) => [candidate.id, candidate.name] as [string, string])]}
        />
        <MiniTextArea id="breeding-notes" label="備註" placeholder="例：首次配對、鎖尾、產卵狀況" />
        <button
          className="inline-flex min-h-10 items-center justify-center rounded-md bg-slate-950 px-3 text-sm font-medium text-white sm:col-span-2"
          type="submit"
        >
          新增繁殖紀錄
        </button>
      </form>

      {events.length > 0 ? (
        <ol className="space-y-2">
          {events.map((event) => (
            <li className="rounded-md border border-slate-200 p-3 text-sm" key={event.id}>
              <p className="font-semibold text-slate-950">
                {event.date} · {labelBreedingEvent(event.eventType)} · {findAnimalName(animals, event.partnerId)}
              </p>
              {event.notes ? <p className="mt-1 leading-6 text-slate-600">{event.notes}</p> : null}
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm leading-6 text-slate-500">
          尚未建立繁殖紀錄。可以先記配對、產卵/生產、孵化或子代首次餵食。
        </p>
      )}
    </div>
  );
}

function GeneticOutcomePreview({ animal, animals }: { animal: Animal; animals: Animal[] }) {
  const catalog = useMemo(() => getTraitCatalogForSpecies(animal.species), [animal.species]);
  const calculatorCatalog = useMemo(() => catalog.map(toCalculatorDisplayTrait), [catalog]);
  const sireProfile = useMemo(() => findAnimalById(animals, animal.sireId), [animal.sireId, animals]);
  const damProfile = useMemo(() => findAnimalById(animals, animal.damId), [animal.damId, animals]);
  const autoSireSelection = useMemo(() => genesToParentSelection(sireProfile?.genes ?? [], catalog), [catalog, sireProfile]);
  const autoDamSelection = useMemo(() => genesToParentSelection(damProfile?.genes ?? [], catalog), [catalog, damProfile]);
  const [sireTraitId, setSireTraitId] = useState(catalog[0]?.id ?? "");
  const [sireState, setSireState] = useState<GeneticParentState>("het");
  const [damTraitId, setDamTraitId] = useState(catalog[0]?.id ?? "");
  const [damState, setDamState] = useState<GeneticParentState>("het");
  const [sireSelection, setSireSelection] = useState<GeneticParentSelection>({});
  const [damSelection, setDamSelection] = useState<GeneticParentSelection>({});
  const activeSireTraitId = catalog.some((trait) => trait.id === sireTraitId) ? sireTraitId : (catalog[0]?.id ?? "");
  const activeDamTraitId = catalog.some((trait) => trait.id === damTraitId) ? damTraitId : (catalog[0]?.id ?? "");
  const combinedSireSelection = useMemo(
    () => ({ ...autoSireSelection, ...sireSelection }),
    [autoSireSelection, sireSelection],
  );
  const combinedDamSelection = useMemo(
    () => ({ ...autoDamSelection, ...damSelection }),
    [autoDamSelection, damSelection],
  );
  const outcomes = calculateOffspringOutcomes(combinedSireSelection, combinedDamSelection, calculatorCatalog).slice(0, 8);
  const riskWarnings = getSelectionRiskWarnings(catalog, combinedSireSelection, combinedDamSelection);

  function addSireTrait() {
    if (!activeSireTraitId) return;
    setSireSelection({ ...sireSelection, [activeSireTraitId]: sireState });
  }

  function addDamTrait() {
    if (!activeDamTraitId) return;
    setDamSelection({ ...damSelection, [activeDamTraitId]: damState });
  }

  return (
    <section className="grid gap-3 rounded-md border border-slate-200 bg-slate-50 p-3">
      <div>
        <h3 className="text-sm font-semibold text-slate-950">子代機率預覽</h3>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          先用常見爬蟲繁殖計算器的簡化模型估算，支援 recessive、dominant 與 incomplete dominant。
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <ParentTraitPicker
          autoSelection={autoSireSelection}
          actionLabel="加入父系"
          onAdd={addSireTrait}
          onStateChange={setSireState}
          onTraitChange={setSireTraitId}
          roleLabel="父系"
          traitCatalog={catalog}
          selection={sireSelection}
          state={sireState}
          traitId={activeSireTraitId}
          linkedProfileName={sireProfile?.name}
        />
        <ParentTraitPicker
          autoSelection={autoDamSelection}
          actionLabel="加入母系"
          onAdd={addDamTrait}
          onStateChange={setDamState}
          onTraitChange={setDamTraitId}
          roleLabel="母系"
          traitCatalog={catalog}
          selection={damSelection}
          state={damState}
          traitId={activeDamTraitId}
          linkedProfileName={damProfile?.name}
        />
      </div>

      {riskWarnings.length > 0 ? (
        <div className="rounded-md border border-red-200 bg-red-50 p-3" role="alert">
          <p className="text-sm font-semibold text-red-800">繁殖風險警告</p>
          <ul className="mt-2 space-y-1">
            {riskWarnings.map((warning) => (
              <li className="text-sm font-medium text-red-700" key={warning}>
                {warning}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {outcomes.length > 0 ? (
        <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
          <table className="min-w-full border-collapse text-sm">
            <thead className="bg-slate-100 text-left text-slate-600">
              <tr>
                <th className="px-3 py-2 font-semibold">機率</th>
                <th className="px-3 py-2 font-semibold">Traits</th>
                <th className="px-3 py-2 font-semibold">#Traits</th>
                <th className="px-3 py-2 font-semibold">Morph Name</th>
              </tr>
            </thead>
            <tbody>
              {outcomes.map((outcome) => (
                <tr className="border-t border-slate-100" key={outcome.morphName}>
                  <td className="px-3 py-2 text-slate-800">{formatProbability(outcome.probability)}</td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-1">
                      {outcome.traits.length > 0 ? (
                        outcome.traits.map((trait) => (
                          <span className="rounded-full bg-teal-50 px-2 py-1 text-xs font-medium text-teal-900" key={trait}>
                            {trait}
                          </span>
                        ))
                      ) : (
                        <span className="text-slate-500">Normal</span>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-2 text-slate-800">{outcome.traitCount}</td>
                  <td className="px-3 py-2 font-medium text-slate-950">{outcome.morphName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="rounded-md bg-white p-3 text-sm text-slate-600">
          先替父系與母系加入至少一個基因，這裡會顯示可能子代。
        </p>
      )}
    </section>
  );
}

function ParentTraitPicker({
  actionLabel,
  autoSelection,
  linkedProfileName,
  onAdd,
  onStateChange,
  onTraitChange,
  roleLabel,
  selection,
  state,
  traitCatalog,
  traitId,
}: {
  actionLabel: string;
  autoSelection: GeneticParentSelection;
  linkedProfileName?: string;
  onAdd: () => void;
  onStateChange: (state: GeneticParentState) => void;
  onTraitChange: (traitId: string) => void;
  roleLabel: string;
  selection: GeneticParentSelection;
  state: GeneticParentState;
  traitCatalog: ReptileTraitDefinition[];
  traitId: string;
}) {
  const selectedTraits = Object.entries(selection);
  const autoTraits = Object.entries(autoSelection);

  return (
    <div className="grid gap-2 rounded-md border border-slate-200 bg-white p-3">
      <h4 className="text-sm font-semibold text-slate-950">{roleLabel}假設</h4>
      {autoTraits.length > 0 && linkedProfileName ? (
        <p className="rounded-md bg-teal-50 px-3 py-2 text-sm font-medium text-teal-900">
          已從{roleLabel} {linkedProfileName} 帶入 {autoTraits.length} 個基因
        </p>
      ) : null}
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-medium text-slate-700">
          {roleLabel}預覽基因
          <select
            className="min-h-10 rounded-md border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:ring-2 focus:ring-slate-900"
            onChange={(event) => onTraitChange(event.target.value)}
            value={traitId}
          >
            {traitCatalog.map((trait) => (
              <option key={trait.id} value={trait.id}>
                {displayTraitName(trait)}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-700">
          {roleLabel}預覽狀態
          <select
            className="min-h-10 rounded-md border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:ring-2 focus:ring-slate-900"
            onChange={(event) => onStateChange(event.target.value as GeneticParentState)}
            value={state}
          >
            <option value="het">Het / 一份基因</option>
            <option value="visual">Visual / 可視</option>
            <option value="super">Super / 兩份可視</option>
            <option value="none">未帶此基因</option>
          </select>
        </label>
      </div>
      <button
        className="inline-flex min-h-10 items-center justify-center rounded-md border border-slate-300 px-3 text-sm font-medium text-slate-900 transition hover:bg-slate-50"
        onClick={onAdd}
        type="button"
      >
        {actionLabel}
      </button>
      {selectedTraits.length > 0 ? (
        <div className="flex flex-wrap gap-1">
          {selectedTraits.map(([selectedTraitId, selectedState]) =>
            selectedState ? (
              <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700" key={selectedTraitId}>
                {findTraitLabel(selectedTraitId, traitCatalog)} · {labelParentState(selectedState)}
              </span>
            ) : null,
          )}
        </div>
      ) : null}
      {autoTraits.length > 0 ? (
        <div className="flex flex-wrap gap-1">
          {autoTraits.map(([selectedTraitId, selectedState]) =>
            selectedState ? (
              <span className="rounded-full bg-teal-50 px-2 py-1 text-xs font-medium text-teal-900" key={selectedTraitId}>
                {findTraitLabel(selectedTraitId, traitCatalog)} · {labelParentState(selectedState)}
              </span>
            ) : null,
          )}
        </div>
      ) : null}
    </div>
  );
}

function GeneRecordList({
  genes,
  traitCatalog,
}: {
  genes: GeneRecord[];
  traitCatalog: ReptileTraitDefinition[];
}) {
  if (genes.length === 0) return null;

  return (
    <div className="grid gap-2">
      {genes.map((gene) => {
        const warnings = getGeneRecordWarnings(gene);

        return (
          <div className="rounded-md border border-slate-200 bg-white p-3" key={gene.id}>
            <p className="text-sm font-semibold text-slate-950">
              {formatGeneRecordLabel(gene, traitCatalog)} · {labelGeneKind(gene.kind)} · {labelInheritanceMode(gene.inheritance)}
            </p>
            {warnings.length > 0 ? (
              <ul className="mt-2 space-y-1">
                {warnings.map((warning) => (
                  <li className="text-sm font-medium text-red-700" key={warning}>
                    {warning}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function MiniField({
  id,
  label,
  placeholder,
  type = "text",
}: {
  id: string;
  label: string;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="grid gap-1 text-sm font-medium text-slate-700" htmlFor={id}>
      {label}
      <input
        className="min-h-10 rounded-md border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:ring-2 focus:ring-slate-900"
        id={id}
        name={id}
        placeholder={placeholder}
        type={type}
      />
    </label>
  );
}

function MiniSelect({
  id,
  label,
  onChange,
  options,
  value,
}: {
  id: string;
  label: string;
  onChange?: (value: string) => void;
  options: Array<[string, string]>;
  value?: string;
}) {
  return (
    <label className="grid gap-1 text-sm font-medium text-slate-700" htmlFor={id}>
      {label}
      <select
        className="min-h-10 rounded-md border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:ring-2 focus:ring-slate-900"
        id={id}
        name={id}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        value={value}
      >
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        ))}
      </select>
    </label>
  );
}

function MiniTextArea({
  id,
  label,
  placeholder,
}: {
  id: string;
  label: string;
  placeholder?: string;
}) {
  return (
    <label className="grid gap-1 text-sm font-medium text-slate-700 sm:col-span-2" htmlFor={id}>
      {label}
      <textarea
        className="min-h-20 rounded-md border border-slate-300 bg-white p-3 text-base text-slate-950 outline-none focus:ring-2 focus:ring-slate-900"
        id={id}
        name={id}
        placeholder={placeholder}
      />
    </label>
  );
}

function normalizeLineageGenes(animal: Animal): { dam: GeneRecord[]; sire: GeneRecord[] } {
  return {
    dam: animal.lineageGeneNotes?.dam ?? [],
    sire: animal.lineageGeneNotes?.sire ?? [],
  };
}

function createGeneRecord(
  name: string,
  kind: GeneKind,
  inheritance: GeneticInheritanceMode,
  confidence: EvidenceSource,
): GeneRecord {
  return {
    confidence,
    evidenceFileIds: [],
    id: createLocalId("gene"),
    inheritance,
    kind,
    name,
  };
}

function formatGeneList(genes: GeneRecord[], catalog: ReptileTraitDefinition[]): string {
  return genes.length > 0 ? genes.map((gene) => formatGeneRecordLabel(gene, catalog)).join(" · ") : "尚未記錄";
}

function createLocalId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function nullableFormValue(value: FormDataEntryValue | null): string | null {
  const text = typeof value === "string" ? value.trim() : "";
  return text ? text : null;
}

function labelBreedingEvent(eventType: BreedingEventType): string {
  return breedingEventOptions.find(([value]) => value === eventType)?.[1] ?? eventType;
}

function labelAttachmentKind(kind: AnimalAttachmentKind): string {
  return attachmentKindOptions.find(([value]) => value === kind)?.[1] ?? kind;
}

function findTraitLabel(traitId: string, catalog: ReptileTraitDefinition[]): string {
  const trait = catalog.find((candidate) => candidate.id === traitId);
  return trait ? displayTraitName(trait) : traitId;
}

function labelParentState(state: GeneticParentState): string {
  const labels: Record<GeneticParentState, string> = {
    het: "het",
    none: "未帶",
    super: "super",
    visual: "可視",
  };
  return labels[state];
}

function labelGeneKind(kind: GeneKind): string {
  const labels: Record<GeneKind, string> = {
    het: "het",
    possible_het: "possible het",
    visible: "可視",
  };
  return labels[kind];
}

function labelInheritanceMode(inheritance: GeneticInheritanceMode | undefined): string {
  if (!inheritance) return "遺傳模式未記錄";
  if (inheritance === "dominant") return "顯性";
  if (inheritance === "incomplete_dominant") return "不完全顯性";
  return "隱性";
}

function getGeneRecordWarnings(gene: GeneRecord): string[] {
  if ((gene.kind === "het" || gene.kind === "possible_het") && gene.inheritance === "dominant") {
    return ["顯性通常一份就會表現；如果外觀看起來普通，請確認這筆 het/possible het 資料。"];
  }
  if ((gene.kind === "het" || gene.kind === "possible_het") && gene.inheritance === "incomplete_dominant") {
    return ["不完全顯性通常一份就會表現；如果外觀看起來普通，請確認這筆 het/possible het 資料。"];
  }
  return [];
}

function formatGeneRecordLabel(gene: GeneRecord, catalog: ReptileTraitDefinition[]): string {
  const trait = findTraitByName(gene.name, catalog);
  return trait ? displayTraitName(trait) : gene.name;
}

function toCalculatorDisplayTrait(trait: ReptileTraitDefinition): ReptileTraitDefinition {
  const displayName = displayTraitName(trait);
  return {
    ...trait,
    hetLabel: trait.hetLabel ? `Het ${displayName}` : undefined,
    label: displayName,
    superLabel: trait.superLabel ? `Super ${displayName}` : trait.inheritance === "incomplete_dominant" ? `Super ${displayName}` : undefined,
  };
}

function getSelectionRiskWarnings(
  catalog: ReptileTraitDefinition[],
  sireSelection: GeneticParentSelection,
  damSelection: GeneticParentSelection,
): string[] {
  const selectedIds = new Set([...Object.keys(sireSelection), ...Object.keys(damSelection)]);
  const warnings = new Set<string>();

  for (const trait of catalog) {
    if (!selectedIds.has(trait.id)) continue;
    for (const warning of getTraitRiskWarnings(trait)) warnings.add(warning);
  }

  return Array.from(warnings);
}

function genesToParentSelection(genes: GeneRecord[], catalog: ReptileTraitDefinition[]): GeneticParentSelection {
  return genes.reduce<GeneticParentSelection>((selection, gene) => {
    const state = geneKindToParentState(gene.kind);
    if (!state) return selection;

    const trait = findTraitByGeneName(gene.name, catalog);
    if (!trait) return selection;

    return {
      ...selection,
      [trait.id]: state,
    };
  }, {});
}

function geneKindToParentState(kind: GeneKind): GeneticParentState | null {
  if (kind === "visible") return "visual";
  if (kind === "het") return "het";
  return null;
}

function findTraitByGeneName(name: string, catalog: ReptileTraitDefinition[]): ReptileTraitDefinition | undefined {
  return findTraitByName(name, catalog);
}

function findAnimalById(animals: Animal[], animalId: string | null): Animal | undefined {
  if (!animalId) return undefined;
  return animals.find((candidate) => candidate.id === animalId);
}

function findAnimalName(animals: Animal[], animalId: string | null): string {
  if (!animalId) return "未指定";
  return animals.find((animal) => animal.id === animalId)?.name ?? animalId;
}

function TimelineContent({ animalId, records }: { animalId: string; records: LogRecord[] }) {
  const [filter, setFilter] = useState<TimelineFilter>("all");
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [timelineExpanded, setTimelineExpanded] = useState(false);
  const visibleRecords = filter === "all" ? records : records.filter((record) => record.recordType === filter);
  const displayedRecords = timelineExpanded ? visibleRecords : visibleRecords.slice(0, timelinePreviewLimit);
  const groupedRecords = groupRecordsByDate(displayedRecords);
  const filterOptions = getTimelineFilterOptions(records);
  const duplicateCount = countDuplicateRecords(records);
  const weightRecords = getWeightRecords(records);
  const hasHiddenRecords = visibleRecords.length > displayedRecords.length;

  function handleDeleteRecord(record: LogRecord) {
    if (!window.confirm(`刪除 ${getRecordTypeLabel(record.recordType)} ${record.occurredOn}?`)) return;

    if (deleteLogRecord(record.id)) {
      setStatusMessage(`已刪除 ${getRecordTypeLabel(record.recordType)} ${record.occurredOn}`);
    }
  }

  function handleSaveRecord(updatedRecord: LogRecord) {
    if (updateLogRecord(updatedRecord)) {
      setEditingRecordId(null);
      setStatusMessage(`已更新${getRecordTypeLabel(updatedRecord.recordType)} ${updatedRecord.occurredOn}`);
    }
  }

  function handleDeleteDuplicates() {
    if (!window.confirm(`清除 ${duplicateCount} 筆完全重複的紀錄?`)) return;

    const removedCount = deleteDuplicateLogRecordsForAnimal(animalId);
    setStatusMessage(removedCount > 0 ? `已清除 ${removedCount} 筆重複紀錄` : "目前沒有重複紀錄");
  }

  return (
    <div className="space-y-4">
      {filterOptions.length > 1 ? (
        <div className="flex gap-2 overflow-x-auto pb-1" role="toolbar" aria-label="時間軸篩選">
          {filterOptions.map((option) => {
            const active = filter === option.id;

            return (
              <button
                aria-label={option.id === "all" ? "總覽" : `只看${option.label}`}
                aria-pressed={active}
                className={
                  active
                    ? "inline-flex min-h-10 shrink-0 items-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white"
                    : "inline-flex min-h-10 shrink-0 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 transition hover:bg-slate-100"
                }
                key={option.id}
                onClick={() => {
                  setFilter(option.id);
                  setTimelineExpanded(false);
                }}
                type="button"
              >
                {renderTimelineFilterIcon(option.id)}
                <span>{option.label}</span>
                <span
                  className={
                    active
                      ? "rounded-full bg-white/15 px-1.5 text-xs text-white"
                      : "rounded-full bg-slate-100 px-1.5 text-xs text-slate-500"
                  }
                >
                  {option.count}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}

      {duplicateCount > 0 ? (
        <button
          className="inline-flex min-h-10 items-center gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 text-sm font-medium text-amber-900 transition hover:bg-amber-100"
          onClick={handleDeleteDuplicates}
          type="button"
        >
          <Trash2 aria-hidden="true" className="size-4" />
          清除 {duplicateCount} 筆重複紀錄
        </button>
      ) : null}

      {statusMessage ? (
        <p className="rounded-md bg-teal-50 p-3 text-sm font-medium text-teal-900" role="status">
          {statusMessage}
        </p>
      ) : null}

      {filter === "weight" && weightRecords.length > 0 ? <WeightTrendChart records={weightRecords} /> : null}

      {groupedRecords.length > 0 ? (
        <ol className="space-y-4">
          {groupedRecords.map((group) => (
            <li className="space-y-2" key={group.date}>
              <time
                className="inline-flex rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800"
                dateTime={group.date}
              >
                {group.date}
              </time>
              <ol className="space-y-2">
                {group.records.map((record) => (
                  <li className="rounded-md border border-slate-200 p-3" key={record.id}>
                    <div className="flex gap-3">
                      <RecordTypeIcon recordType={record.recordType} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-slate-950">
                            {getRecordTypeLabel(record.recordType)}
                          </p>
                          <div className="flex items-center gap-2">
                            <time className="text-xs font-medium text-slate-500" dateTime={record.createdAt}>
                              已儲存
                            </time>
                            <button
                              aria-label={`編輯${getRecordTypeLabel(record.recordType)} ${record.occurredOn}`}
                              className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-md border border-slate-300 text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900"
                              onClick={() => setEditingRecordId(record.id)}
                              type="button"
                            >
                              <Pencil aria-hidden="true" className="size-4" />
                            </button>
                            <button
                              aria-label={`刪除${getRecordTypeLabel(record.recordType)} ${record.occurredOn}`}
                              className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-md border border-red-200 text-red-700 transition hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-700"
                              onClick={() => handleDeleteRecord(record)}
                              type="button"
                            >
                              <Trash2 aria-hidden="true" className="size-4" />
                            </button>
                          </div>
                        </div>
                        <p className="mt-1 text-sm leading-6 text-slate-600">{formatRecordSummary(record)}</p>
                        {editingRecordId === record.id ? (
                          <TimelineRecordEditor
                            onCancel={() => setEditingRecordId(null)}
                            onSave={handleSaveRecord}
                            record={record}
                          />
                        ) : null}
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </li>
          ))}
        </ol>
      ) : (
        <div className="rounded-md border border-dashed border-slate-300 bg-slate-50 p-3">
          <p className="text-sm leading-6 text-slate-600">
            {filter === "all"
              ? "目前還沒有時間軸紀錄。餵食、體重、蛻皮、排泄和健康觀察儲存後都會依日期出現在這裡。"
              : `目前沒有${getRecordTypeLabel(filter)}紀錄。`}
          </p>
        </div>
      )}

      {visibleRecords.length > timelinePreviewLimit ? (
        <button
          className="inline-flex min-h-10 items-center rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900"
          onClick={() => setTimelineExpanded((current) => !current)}
          type="button"
        >
          {hasHiddenRecords ? `顯示全部 ${visibleRecords.length} 筆` : "收合紀錄"}
        </button>
      ) : null}

      <Link
        className="inline-flex min-h-10 items-center rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900"
        href={`/log?animalId=${animalId}`}
      >
        新增紀錄
      </Link>
    </div>
  );
}

function TimelineRecordEditor({
  onCancel,
  onSave,
  record,
}: {
  onCancel: () => void;
  onSave: (record: LogRecord) => void;
  record: LogRecord;
}) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    let values = Object.fromEntries(
      Array.from(formData.entries()).map(([key, value]) => [key, String(value)]),
    );

    if (record.recordType === "feeding") {
      const feedingItems = collectTimelineFeedingItems(values);
      values = Object.fromEntries(
        Object.entries(values).filter(([key]) => !key.startsWith("feeding-item-")),
      );
      values["feeding-items"] = JSON.stringify(feedingItems);
    }

    const dateField = `${record.recordType}-date`;
    const occurredOn = values[dateField] || record.occurredOn;
    values[dateField] = occurredOn;

    onSave({
      ...record,
      occurredOn,
      values,
    });
  }

  return (
    <form
      aria-label={`編輯${getRecordTypeLabel(record.recordType)}紀錄`}
      className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3"
      onSubmit={handleSubmit}
    >
      <TimelineRecordEditorFields record={record} />
      <div className="mt-3 flex flex-wrap justify-end gap-2">
        <button
          className="inline-flex min-h-10 items-center rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 transition hover:bg-slate-100"
          onClick={onCancel}
          type="button"
        >
          取消
        </button>
        <button
          className="inline-flex min-h-10 items-center rounded-md bg-slate-950 px-4 text-sm font-medium text-white transition hover:bg-slate-800"
          type="submit"
        >
          儲存修改
        </button>
      </div>
    </form>
  );
}

function TimelineRecordEditorFields({ record }: { record: LogRecord }) {
  switch (record.recordType) {
    case "feeding":
      return (
        <EditorGrid>
          <EditorField
            defaultValue={record.values["feeding-date"] || record.occurredOn}
            id="feeding-date"
            label="餵食日期"
            type="date"
          />
          <TimelineFeedingItemsEditor record={record} />
          <EditorSelectField
            defaultValue={record.values["feeding-result"] || "ate"}
            id="feeding-result"
            label="結果"
            options={[
              ["ate", "已吃"],
              ["refused", "拒食"],
              ["partial", "吃一部分"],
              ["regurgitated", "吐食"],
            ]}
          />
          <EditorTextAreaField
            defaultValue={record.values["feeding-notes"] || ""}
            id="feeding-notes"
            label="備註"
          />
        </EditorGrid>
      );
    case "weight":
      return (
        <EditorGrid>
          <EditorField
            defaultValue={record.values["weight-date"] || record.occurredOn}
            id="weight-date"
            label="測量日期"
            type="date"
          />
          <EditorField
            defaultValue={record.values["weight-value"] || ""}
            id="weight-value"
            inputMode="decimal"
            label="重量"
            min="0"
            step="0.1"
            type="number"
          />
          <EditorSelectField
            defaultValue={record.values["weight-unit"] || "g"}
            id="weight-unit"
            label="單位"
            options={[
              ["g", "g"],
              ["kg", "kg"],
            ]}
          />
          <EditorTextAreaField
            defaultValue={record.values["weight-notes"] || ""}
            id="weight-notes"
            label="備註"
          />
        </EditorGrid>
      );
    case "length":
      return (
        <EditorGrid>
          <EditorField
            defaultValue={record.values["length-date"] || record.occurredOn}
            id="length-date"
            label="測量日期"
            type="date"
          />
          <EditorField
            defaultValue={record.values["length-value"] || ""}
            id="length-value"
            inputMode="decimal"
            label="體長"
            min="0"
            step="0.1"
            type="number"
          />
          <EditorSelectField
            defaultValue={record.values["length-unit"] || "cm"}
            id="length-unit"
            label="單位"
            options={[
              ["cm", "cm"],
              ["m", "m"],
            ]}
          />
          <EditorField
            defaultValue={record.values["length-method"] || ""}
            id="length-method"
            label="測量方式"
          />
        </EditorGrid>
      );
    case "waste":
      return (
        <EditorGrid>
          <EditorField
            defaultValue={record.values["waste-date"] || record.occurredOn}
            id="waste-date"
            label="排泄日期"
            type="date"
          />
          <EditorSelectField
            defaultValue={record.values["waste-type"] || "feces"}
            id="waste-type"
            label="類型"
            options={[
              ["feces", "糞便"],
              ["urate", "尿酸"],
              ["both", "糞便 + 尿酸"],
            ]}
          />
          <EditorSelectField
            defaultValue={record.values["waste-condition"] || "normal"}
            id="waste-condition"
            label="狀態"
            options={[
              ["normal", "正常"],
              ["dry", "偏乾"],
              ["loose", "偏軟"],
              ["abnormal", "異常"],
            ]}
          />
          <EditorTextAreaField
            defaultValue={record.values["waste-notes"] || ""}
            id="waste-notes"
            label="備註"
          />
        </EditorGrid>
      );
    case "shed":
      return (
        <EditorGrid>
          <EditorField
            defaultValue={record.values["shed-date"] || record.occurredOn}
            id="shed-date"
            label="蛻皮日期"
            type="date"
          />
          <EditorSelectField
            defaultValue={
              record.values["shed-stage"] || legacyShedCompleteToStage(record.values["shed-complete"]) || "complete"
            }
            id="shed-stage"
            label="蛻皮階段"
            options={shedStageOptions}
          />
          <EditorTextAreaField
            defaultValue={record.values["shed-notes"] || ""}
            id="shed-notes"
            label="備註"
          />
        </EditorGrid>
      );
    case "cleaning":
      return (
        <EditorGrid>
          <EditorField
            defaultValue={record.values["cleaning-date"] || record.occurredOn}
            id="cleaning-date"
            label="清潔日期"
            type="date"
          />
          <EditorSelectField
            defaultValue={record.values["cleaning-type"] || "water"}
            id="cleaning-type"
            label="項目"
            options={[
              ["water", "換水"],
              ["spot", "局部清潔"],
              ["deep", "大清"],
            ]}
          />
          <EditorTextAreaField
            defaultValue={record.values["cleaning-notes"] || ""}
            id="cleaning-notes"
            label="備註"
          />
        </EditorGrid>
      );
    case "health":
      return (
        <EditorGrid>
          <EditorField
            defaultValue={record.values["health-date"] || record.occurredOn}
            id="health-date"
            label="觀察日期"
            type="date"
          />
          <EditorTextAreaField
            defaultValue={record.values["health-summary"] || ""}
            id="health-summary"
            label="觀察內容"
          />
          <EditorSelectField
            defaultValue={record.values["health-severity"] || "watch"}
            id="health-severity"
            label="嚴重度"
            options={[
              ["watch", "觀察中"],
              ["mild", "輕微"],
              ["urgent", "需盡快處理"],
            ]}
          />
          <EditorField
            defaultValue={record.values["health-follow-up"] || ""}
            id="health-follow-up"
            label="追蹤日期"
            type="date"
          />
        </EditorGrid>
      );
  }
}

function TimelineFeedingItemsEditor({ record }: { record: LogRecord }) {
  const [rows, setRows] = useState(() => getInitialFeedingRows(record));

  return (
    <fieldset className="grid gap-2 rounded-md border border-slate-200 bg-white p-3 sm:col-span-2">
      <legend className="px-1 text-sm font-semibold text-slate-950">餌料</legend>
      {rows.map((row, index) => {
        const position = index + 1;

        return (
          <div className="grid gap-2 rounded-md bg-slate-50 p-2 sm:grid-cols-[minmax(0,1fr)_110px_90px_auto]" key={row.id}>
            <EditorField
              defaultValue={row.food}
              id={`feeding-item-food-${row.id}`}
              label={`餌料 ${position}`}
            />
            <EditorField
              defaultValue={row.quantity || "1"}
              id={`feeding-item-quantity-${row.id}`}
              inputMode="decimal"
              label={`數量 ${position}`}
              min="0"
              step="0.1"
              type="number"
            />
            <EditorSelectField
              defaultValue={row.unit || "隻"}
              id={`feeding-item-unit-${row.id}`}
              label={`單位 ${position}`}
              options={[
                ["隻", "隻"],
                ["g", "g"],
                ["kg", "kg"],
              ]}
            />
            {rows.length > 1 ? (
              <button
                aria-label={`移除餌料 ${position}`}
                className="inline-flex min-h-10 items-center justify-center self-end rounded-md border border-red-200 px-3 text-sm font-medium text-red-700 transition hover:bg-red-50"
                onClick={() => setRows((current) => current.filter((candidate) => candidate.id !== row.id))}
                type="button"
              >
                移除
              </button>
            ) : null}
          </div>
        );
      })}
      <button
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 transition hover:bg-slate-100"
        onClick={() =>
          setRows((current) => [
            ...current,
            {
              food: "",
              id: Math.max(...current.map((row) => row.id)) + 1,
              quantity: "1",
              unit: "隻",
            },
          ])
        }
        type="button"
      >
        <Plus aria-hidden="true" className="size-4" />
        新增餌料
      </button>
    </fieldset>
  );
}

function EditorGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-3 sm:grid-cols-2">{children}</div>;
}

function EditorField({
  id,
  label,
  ...props
}: {
  id: string;
  label: string;
} & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="grid gap-1 text-sm font-medium text-slate-700" htmlFor={id}>
      {label}
      <input
        className="min-h-10 rounded-md border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:ring-2 focus:ring-slate-900"
        id={id}
        name={id}
        {...props}
      />
    </label>
  );
}

function EditorSelectField({
  defaultValue,
  id,
  label,
  options,
}: {
  defaultValue: string;
  id: string;
  label: string;
  options: Array<[string, string]>;
}) {
  return (
    <label className="grid gap-1 text-sm font-medium text-slate-700" htmlFor={id}>
      {label}
      <select
        className="min-h-10 rounded-md border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:ring-2 focus:ring-slate-900"
        defaultValue={defaultValue}
        id={id}
        name={id}
      >
        {options.map(([value, optionLabel]) => (
          <option key={value} value={value}>
            {optionLabel}
          </option>
        ))}
      </select>
    </label>
  );
}

function EditorTextAreaField({
  defaultValue,
  id,
  label,
}: {
  defaultValue: string;
  id: string;
  label: string;
}) {
  return (
    <label className="grid gap-1 text-sm font-medium text-slate-700 sm:col-span-2" htmlFor={id}>
      {label}
      <textarea
        className="min-h-20 rounded-md border border-slate-300 bg-white p-3 text-base text-slate-950 outline-none focus:ring-2 focus:ring-slate-900"
        defaultValue={defaultValue}
        id={id}
        name={id}
      />
    </label>
  );
}

function getTimelineFilterOptions(records: LogRecord[]): Array<{
  count: number;
  id: TimelineFilter;
  label: string;
}> {
  const presentTypes = recordTypes
    .map((type) => ({
      count: records.filter((record) => record.recordType === type.id).length,
      id: type.id,
      label: type.label,
    }))
    .filter((option) => option.count > 0);

  return [
    {
      count: records.length,
      id: "all",
      label: "總覽",
    },
    ...presentTypes,
  ];
}

function RecordTypeIcon({ recordType }: { recordType: LogRecord["recordType"] }) {
  return (
    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-teal-50 text-teal-800">
      {renderRecordTypeIcon(recordType)}
    </span>
  );
}

function renderTimelineFilterIcon(filter: TimelineFilter) {
  if (filter === "all") {
    return <ListFilter aria-hidden="true" className="size-4" />;
  }

  return renderRecordTypeIcon(filter);
}

function renderRecordTypeIcon(recordType: LogRecord["recordType"]) {
  switch (recordType) {
    case "feeding":
      return <Utensils aria-hidden="true" className="size-4" />;
    case "weight":
      return <Scale aria-hidden="true" className="size-4" />;
    case "length":
      return <Ruler aria-hidden="true" className="size-4" />;
    case "waste":
      return <Droplets aria-hidden="true" className="size-4" />;
    case "shed":
      return <Sparkles aria-hidden="true" className="size-4" />;
    case "cleaning":
      return <Droplets aria-hidden="true" className="size-4" />;
    case "health":
      return <HeartPulse aria-hidden="true" className="size-4" />;
  }
}

function groupRecordsByDate(records: LogRecord[]): Array<{ date: string; records: LogRecord[] }> {
  const groups: Array<{ date: string; records: LogRecord[] }> = [];

  for (const record of records) {
    const group = groups.find((candidate) => candidate.date === record.occurredOn);
    if (group) {
      group.records.push(record);
    } else {
      groups.push({ date: record.occurredOn, records: [record] });
    }
  }

  return groups;
}

function countDuplicateRecords(records: LogRecord[]): number {
  const seen = new Set<string>();
  let duplicateCount = 0;

  for (const record of records) {
    const key = createDuplicateKey(record);
    if (seen.has(key)) {
      duplicateCount += 1;
    } else {
      seen.add(key);
    }
  }

  return duplicateCount;
}

function getRecordTypeLabel(recordType: LogRecord["recordType"]): string {
  return recordTypes.find((type) => type.id === recordType)?.label ?? recordType;
}

function formatRecordSummary(record: LogRecord): string {
  switch (record.recordType) {
    case "weight": {
      const value = record.values["weight-value"];
      const unit = record.values["weight-unit"];
      return value ? `${value}${unit ? ` ${unit}` : ""}` : "已記錄體重日期";
    }
    case "length": {
      const value = record.values["length-value"];
      const unit = record.values["length-unit"];
      return value ? `${value}${unit ? ` ${unit}` : ""}` : "已記錄體長日期";
    }
    case "feeding": {
      const feedingItemsSummary = formatFeedingItemsSummary(record.values["feeding-items"]);
      const amount = record.values["feeding-amount"];
      return (
        [
          feedingItemsSummary || record.values["feeding-food"],
          amount ? `${amount} 份` : "",
          labelRecordValue("feeding-result", record.values["feeding-result"]),
        ]
          .filter(Boolean)
          .join(" · ") || "已記錄餵食"
      );
    }
    case "waste":
      return (
        [
          labelRecordValue("waste-type", record.values["waste-type"]),
          labelRecordValue("waste-condition", record.values["waste-condition"]),
        ]
          .filter(Boolean)
          .join(" · ") || "已記錄排泄"
      );
    case "shed":
      return (
        labelRecordValue("shed-stage", record.values["shed-stage"]) ||
        labelRecordValue("shed-complete", record.values["shed-complete"]) ||
        "已記錄蛻皮"
      );
    case "cleaning":
      return labelRecordValue("cleaning-type", record.values["cleaning-type"]) || "已記錄清潔/換水";
    case "health":
      return (
        record.values["health-summary"] ||
        labelRecordValue("health-severity", record.values["health-severity"]) ||
        "已記錄健康觀察"
      );
  }
}

function labelRecordValue(field: string, value?: string): string {
  if (!value) return "";

  const labels: Record<string, Record<string, string>> = {
    "cleaning-type": {
      deep: "大清",
      spot: "局部清潔",
      water: "換水",
    },
    "feeding-result": {
      ate: "已吃",
      partial: "吃一部分",
      refused: "拒食",
      regurgitated: "吐食",
    },
    "health-severity": {
      mild: "輕微",
      urgent: "需盡快處理",
      watch: "觀察中",
    },
    "shed-stage": Object.fromEntries(shedStageOptions),
    "shed-complete": {
      complete: "完整蛻皮",
      partial: "不完整蛻皮",
      stuck: "卡皮/殘留",
    },
    "waste-condition": {
      abnormal: "異常",
      dry: "偏乾",
      loose: "偏軟",
      normal: "正常",
    },
    "waste-type": {
      both: "糞便 + 尿酸",
      feces: "糞便",
      urate: "尿酸",
    },
  };

  return labels[field]?.[value] ?? value;
}

function getInitialFeedingRows(record: LogRecord): Array<{ food: string; id: number; quantity: string; unit: string }> {
  const feedingItems = parseFeedingItems(record.values["feeding-items"]);

  if (feedingItems.length > 0) {
    return feedingItems.map((item, index) => ({
      ...item,
      id: index,
    }));
  }

  return [
    {
      food: record.values["feeding-food"] || "",
      id: 0,
      quantity: record.values["feeding-amount"] || "1",
      unit: "隻",
    },
  ];
}

function collectTimelineFeedingItems(values: Record<string, string>): Array<{ food: string; quantity: string; unit: string }> {
  return Object.keys(values)
    .filter((key) => key.startsWith("feeding-item-food-"))
    .map((key) => key.replace("feeding-item-food-", ""))
    .sort((a, b) => Number(a) - Number(b))
    .map((rowId) => ({
      food: values[`feeding-item-food-${rowId}`],
      quantity: values[`feeding-item-quantity-${rowId}`] || "1",
      unit: values[`feeding-item-unit-${rowId}`] || "隻",
    }))
    .filter((item) => item.food);
}

function formatFeedingItemsSummary(raw: string | undefined): string {
  if (!raw) return "";

  const feedingItems = parseFeedingItems(raw);
  return feedingItems
    .map((item) => [item.quantity, item.unit, item.food].filter(Boolean).join(" "))
    .filter(Boolean)
    .join(" + ");
}

function parseFeedingItems(raw: string | undefined): Array<{ food: string; quantity: string; unit: string }> {
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(isFeedingItem)
      .map((item) => ({
        food: item.food,
        quantity: item.quantity,
        unit: item.unit,
      }));
  } catch {
    return [];
  }
}

function isFeedingItem(value: unknown): value is { food: string; quantity: string; unit: string } {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<{ food: string; quantity: string; unit: string }>;

  return typeof item.food === "string" && typeof item.quantity === "string" && typeof item.unit === "string";
}

function getWeightRecords(records: LogRecord[]): Array<{ date: string; grams: number; label: string }> {
  return records
    .filter((record) => record.recordType === "weight")
    .map((record) => {
      const value = Number(record.values["weight-value"]);
      const unit = record.values["weight-unit"] || "g";
      if (!Number.isFinite(value)) return null;

      const grams = unit === "kg" ? value * 1000 : value;
      return {
        date: record.occurredOn,
        grams,
        label: `${value} ${unit}`,
      };
    })
    .filter((record): record is { date: string; grams: number; label: string } => record !== null)
    .sort((a, b) => a.date.localeCompare(b.date));
}

function WeightTrendChart({ records }: { records: Array<{ date: string; grams: number; label: string }> }) {
  const width = 320;
  const height = 132;
  const padding = 22;
  const min = Math.min(...records.map((record) => record.grams));
  const max = Math.max(...records.map((record) => record.grams));
  const range = Math.max(max - min, 1);
  const points = records.map((record, index) => {
    const x = records.length === 1 ? width / 2 : padding + (index * (width - padding * 2)) / (records.length - 1);
    const y = height - padding - ((record.grams - min) / range) * (height - padding * 2);
    return { ...record, x, y };
  });
  const linePoints = points.map((point) => `${point.x},${point.y}`).join(" ");

  return (
    <section className="rounded-lg border border-slate-200 bg-slate-50 p-3" aria-label="體重趨勢">
      <div className="mb-2 flex items-center gap-2">
        <TrendingUp aria-hidden="true" className="size-4 text-teal-800" />
        <h3 className="text-sm font-semibold text-slate-950">體重趨勢</h3>
      </div>
      <svg
        aria-label="體重趨勢圖"
        className="h-auto w-full overflow-visible"
        role="img"
        viewBox={`0 0 ${width} ${height}`}
      >
        <title>體重趨勢圖</title>
        <line stroke="#cbd5e1" strokeWidth="1" x1={padding} x2={width - padding} y1={height - padding} y2={height - padding} />
        {points.length > 1 ? (
          <polyline fill="none" points={linePoints} stroke="#0f766e" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />
        ) : null}
        {points.map((point) => (
          <g key={`${point.date}-${point.label}`}>
            <circle cx={point.x} cy={point.y} fill="#0f766e" r="4" />
            <text className="fill-slate-700 text-[10px]" textAnchor="middle" x={point.x} y={point.y - 8}>
              {point.label}
            </text>
            <text className="fill-slate-500 text-[9px]" textAnchor="middle" x={point.x} y={height - 5}>
              {point.date.slice(5)}
            </text>
          </g>
        ))}
      </svg>
    </section>
  );
}

function createDuplicateKey(record: LogRecord): string {
  return JSON.stringify({
    animalId: record.animalId,
    occurredOn: record.occurredOn,
    recordType: record.recordType,
    values: Object.fromEntries(Object.entries(record.values).sort(([a], [b]) => a.localeCompare(b))),
  });
}

function PassportPhoto({ animal }: { animal: Animal }) {
  if (animal.photoUrl) {
    return (
      <div
        aria-label={animal.name}
        className="h-64 w-full bg-cover bg-center md:h-80"
        role="img"
        style={{ backgroundImage: `url(${animal.photoUrl})` }}
      />
    );
  }

  return (
    <div className="flex h-64 w-full items-center justify-center bg-gradient-to-br from-stone-100 via-teal-50 to-sky-100 md:h-80">
      <span className="rounded-full bg-white/80 px-6 py-4 text-3xl font-semibold text-slate-500 shadow-sm">
        {animal.name.slice(0, 2)}
      </span>
    </div>
  );
}

function DetailPanel({
  children,
  highlighted = false,
  id,
  title,
  wide = false,
}: {
  children: ReactNode;
  highlighted?: boolean;
  id: string;
  title: string;
  wide?: boolean;
}) {
  return (
    <section
      aria-label={title}
      className={`scroll-mt-24 rounded-lg border border-slate-200 bg-white p-4 shadow-sm ${
        highlighted ? "detail-panel-highlight" : ""
      } ${wide ? "md:col-span-2" : ""}`}
      id={id}
      role="tabpanel"
    >
      <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
      <div className="mt-3 space-y-2">{children}</div>
    </section>
  );
}

function InfoLine({ label, value }: { label: string; value: string }) {
  return (
    <p className="flex flex-wrap justify-between gap-2 border-b border-slate-100 pb-2 text-sm">
      <span className="font-medium text-slate-500">{label}</span>
      <span className="text-slate-800">{value}</span>
    </p>
  );
}
