"use client";

import { useMemo, useState } from "react";
import type { FormEvent, InputHTMLAttributes, ReactNode } from "react";
import { CalendarDays, CheckCircle2, ChevronDown, ClipboardList, Upload } from "lucide-react";
import { appendLogDraft } from "@/lib/reptiles/log-drafts";
import { recordTypes } from "@/lib/reptiles/record-types";
import type { Animal, RecordTypeId } from "@/lib/reptiles/types";

export function LogWizard({
  animals,
  preselectedAnimalId,
}: {
  animals: Animal[];
  preselectedAnimalId?: string;
}) {
  const [animalId, setAnimalId] = useState(preselectedAnimalId ?? "");
  const [recordType, setRecordType] = useState<RecordTypeId | "">("");

  const selectedAnimal = useMemo(
    () => animals.find((animal) => animal.id === animalId) ?? null,
    [animalId, animals],
  );
  return (
    <section className="space-y-5">
      <div>
        <p className="text-sm font-medium text-teal-700">Quick record</p>
        <h1 className="text-2xl font-semibold text-slate-950">Log</h1>
        <p className="mt-1 max-w-2xl leading-7 text-slate-600">
          選擇個體與紀錄類型，先把照護事件快速留下來；詳細欄位會依類型逐步補齊。
        </p>
      </div>

      <WizardPanel icon={ClipboardList} title="Animal">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {animals.map((animal) => (
            <button
              aria-label={animal.name}
              aria-pressed={animalId === animal.id}
              className={
                animalId === animal.id
                  ? "min-h-12 rounded-md bg-slate-950 px-4 text-left text-sm font-medium text-white"
                  : "min-h-12 rounded-md border border-slate-300 bg-white px-4 text-left text-sm font-medium text-slate-900 transition hover:bg-slate-100"
              }
              key={animal.id}
              onClick={() => setAnimalId(animal.id)}
              type="button"
            >
              <span className="block">{animal.name}</span>
              <span className={animalId === animal.id ? "text-xs text-slate-300" : "text-xs text-slate-500"}>
                {animal.species}
              </span>
            </button>
          ))}
        </div>
      </WizardPanel>

      <WizardPanel icon={CalendarDays} title="Record">
        <div className="grid gap-3">
          {recordTypes.map((type) => (
            <RecordCard
              active={recordType === type.id}
              key={type.id}
              onOpen={() => setRecordType((current) => (current === type.id ? "" : type.id))}
              selectedAnimalId={selectedAnimal?.id}
              recordType={type.id}
              selectedAnimalName={selectedAnimal?.name}
              title={type.label}
              description={type.description}
            />
          ))}
        </div>
      </WizardPanel>
    </section>
  );
}

function RecordCard({
  active,
  description,
  onOpen,
  recordType,
  selectedAnimalId,
  selectedAnimalName,
  title,
}: {
  active: boolean;
  description: string;
  onOpen: () => void;
  recordType: RecordTypeId;
  selectedAnimalId?: string;
  selectedAnimalName?: string;
  title: string;
}) {
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  function handleDraftSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedAnimalId) return;

    const formData = new FormData(event.currentTarget);
    const values = Object.fromEntries(
      Array.from(formData.entries()).map(([key, value]) => [key, String(value)]),
    );

    appendLogDraft({
      animalId: selectedAnimalId,
      recordType,
      values,
    });
    setSaveMessage("Draft saved");
  }

  return (
    <article
      className={
        active
          ? "overflow-hidden rounded-lg border border-teal-700 bg-teal-50 shadow-sm"
          : "overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm"
      }
    >
      <button
        aria-expanded={active}
        aria-label={title}
        aria-pressed={active}
        className="flex min-h-16 w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-slate-50"
        onClick={onOpen}
        type="button"
      >
        <span>
          <span className="block text-sm font-semibold text-slate-950">{title}</span>
          <span className="mt-0.5 block text-xs leading-5 text-slate-500">{description}</span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={active ? "size-5 shrink-0 rotate-180 text-teal-800" : "size-5 shrink-0 text-slate-400"}
        />
      </button>

      {active ? (
        <section aria-label={`${title}紀錄`} className="border-t border-teal-100 bg-white p-4" role="region">
          <form onSubmit={handleDraftSave}>
            <RecordFields recordType={recordType} />
            <DraftActions
              disabled={!selectedAnimalName}
              saveMessage={saveMessage}
              selectedAnimalName={selectedAnimalName}
              title={title}
            />
          </form>
        </section>
      ) : null}
    </article>
  );
}

function RecordFields({ recordType }: { recordType: RecordTypeId }) {
  switch (recordType) {
    case "feeding":
      return (
        <FormGrid>
          <Field id="feeding-date" label="餵食日期" type="date" />
          <Field id="feeding-food" label="餌料" placeholder="例：小白鼠、乳鼠" />
          <Field id="feeding-amount" inputMode="decimal" label="份量" min="0" type="number" />
          <SelectField
            id="feeding-result"
            label="結果"
            options={[
              ["ate", "已吃"],
              ["refused", "拒食"],
              ["partial", "吃一部分"],
              ["regurgitated", "吐食"],
            ]}
          />
          <TextAreaField id="feeding-notes" label="備註" placeholder="狀態、食慾或下次提醒" />
          <PhotoButton />
        </FormGrid>
      );
    case "weight":
      return (
        <FormGrid>
          <Field id="weight-date" label="測量日期" type="date" />
          <Field id="weight-value" inputMode="decimal" label="重量" min="0" step="0.1" type="number" />
          <SelectField
            id="weight-unit"
            label="單位"
            options={[
              ["g", "g"],
              ["kg", "kg"],
            ]}
          />
          <TextAreaField id="weight-notes" label="備註" placeholder="是否空腹、剛排泄、測量狀態" />
          <PhotoButton />
        </FormGrid>
      );
    case "length":
      return (
        <FormGrid>
          <Field id="length-date" label="測量日期" type="date" />
          <Field id="length-value" inputMode="decimal" label="體長" min="0" step="0.1" type="number" />
          <SelectField
            id="length-unit"
            label="單位"
            options={[
              ["cm", "cm"],
              ["m", "m"],
            ]}
          />
          <Field id="length-method" label="測量方式" placeholder="例：目測、貼線測量" />
          <PhotoButton />
        </FormGrid>
      );
    case "waste":
      return (
        <FormGrid>
          <Field id="waste-date" label="排泄日期" type="date" />
          <SelectField
            id="waste-type"
            label="類型"
            options={[
              ["feces", "糞便"],
              ["urate", "尿酸"],
              ["both", "糞便 + 尿酸"],
            ]}
          />
          <SelectField
            id="waste-condition"
            label="狀態"
            options={[
              ["normal", "正常"],
              ["dry", "偏乾"],
              ["loose", "偏軟"],
              ["abnormal", "異常"],
            ]}
          />
          <TextAreaField id="waste-notes" label="備註" placeholder="顏色、量或需要追蹤的狀況" />
          <PhotoButton />
        </FormGrid>
      );
    case "shed":
      return (
        <FormGrid>
          <Field id="shed-date" label="蛻皮日期" type="date" />
          <SelectField
            id="shed-complete"
            label="完整度"
            options={[
              ["complete", "完整"],
              ["partial", "不完整"],
              ["stuck", "有殘留"],
            ]}
          />
          <TextAreaField id="shed-notes" label="備註" placeholder="眼鏡、尾尖、濕度或協助處理" />
          <PhotoButton />
        </FormGrid>
      );
    case "cleaning":
      return (
        <FormGrid>
          <Field id="cleaning-date" label="清潔日期" type="date" />
          <SelectField
            id="cleaning-type"
            label="項目"
            options={[
              ["water", "換水"],
              ["spot", "局部清潔"],
              ["deep", "大清"],
            ]}
          />
          <TextAreaField id="cleaning-notes" label="備註" placeholder="墊材、環境、濕度或待補用品" />
          <PhotoButton />
        </FormGrid>
      );
    case "health":
      return (
        <FormGrid>
          <Field id="health-date" label="觀察日期" type="date" />
          <TextAreaField id="health-summary" label="觀察內容" placeholder="簡短記下異常、食慾、呼吸或活動狀況" />
          <SelectField
            id="health-severity"
            label="嚴重度"
            options={[
              ["watch", "觀察中"],
              ["mild", "輕微"],
              ["urgent", "需盡快處理"],
            ]}
          />
          <Field id="health-follow-up" label="追蹤日期" type="date" />
          <PhotoButton />
        </FormGrid>
      );
  }
}

function FormGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-3 sm:grid-cols-2">{children}</div>;
}

function Field({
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
        className="min-h-11 rounded-md border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:ring-2 focus:ring-slate-900"
        id={id}
        name={id}
        {...props}
      />
    </label>
  );
}

function SelectField({
  id,
  label,
  options,
}: {
  id: string;
  label: string;
  options: Array<[string, string]>;
}) {
  return (
    <label className="grid gap-1 text-sm font-medium text-slate-700" htmlFor={id}>
      {label}
      <select
        className="min-h-11 rounded-md border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:ring-2 focus:ring-slate-900"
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

function TextAreaField({
  id,
  label,
  placeholder,
}: {
  id: string;
  label: string;
  placeholder: string;
}) {
  return (
    <label className="grid gap-1 text-sm font-medium text-slate-700 sm:col-span-2" htmlFor={id}>
      {label}
      <textarea
        className="min-h-24 rounded-md border border-slate-300 bg-white p-3 text-base text-slate-950 outline-none focus:ring-2 focus:ring-slate-900"
        id={id}
        name={id}
        placeholder={placeholder}
      />
    </label>
  );
}

function PhotoButton() {
  return (
    <div className="sm:col-span-2">
      <button
        className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 transition hover:bg-slate-100"
        type="button"
      >
        <Upload aria-hidden="true" className="size-4" />
        上傳照片
      </button>
    </div>
  );
}

function DraftActions({
  disabled,
  saveMessage,
  selectedAnimalName,
  title,
}: {
  disabled: boolean;
  saveMessage: string | null;
  selectedAnimalName?: string;
  title: string;
}) {
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md bg-slate-100 p-3 text-sm text-slate-700">
      <div>
        <span>{selectedAnimalName ? `${selectedAnimalName} · ${title}` : "請先選擇個體"}</span>
        {saveMessage ? (
          <p className="mt-1 font-medium text-teal-700" role="status">
            {saveMessage}
          </p>
        ) : null}
      </div>
      <button
        className="inline-flex min-h-10 items-center gap-2 rounded-md bg-slate-950 px-4 font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-300"
        disabled={disabled}
        type="submit"
      >
        <CheckCircle2 aria-hidden="true" className="size-4" />
        Save draft
      </button>
    </div>
  );
}

function WizardPanel({
  children,
  icon: Icon,
  title,
}: {
  children: ReactNode;
  icon: typeof ClipboardList;
  title: string;
}) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-950">
        <Icon aria-hidden="true" className="size-5 text-teal-700" />
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}
