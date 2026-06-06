import type { LogRecord } from "./log-records";
import { legacyShedCompleteToStage, shedStageOptions } from "./shed-stages";

export type CareSummary = {
  lastFeeding: string;
  shedNotes: string;
  weightTrend: string;
};

const feedingResultLabels: Record<string, string> = {
  ate: "已吃",
  partial: "吃一部分",
  refused: "拒食",
  regurgitated: "吐食",
};

const shedStageLabels: Record<string, string> = Object.fromEntries(shedStageOptions);

export function buildCareSummary(animalId: string, records: LogRecord[]): CareSummary {
  const animalRecords = records
    .filter((record) => record.animalId === animalId)
    .sort((a, b) => b.occurredOn.localeCompare(a.occurredOn) || b.createdAt.localeCompare(a.createdAt));

  return {
    lastFeeding: formatLastFeeding(animalRecords),
    shedNotes: formatShedNotes(animalRecords),
    weightTrend: formatWeightTrend(animalRecords),
  };
}

function formatLastFeeding(records: LogRecord[]): string {
  const record = records.find((candidate) => candidate.recordType === "feeding");
  if (!record) return "尚未建立餵食紀錄";

  const summary = [
    formatFeedingItemsSummary(record.values["feeding-items"]) || record.values["feeding-food"],
    feedingResultLabels[record.values["feeding-result"] ?? ""],
  ]
    .filter(Boolean)
    .join(" · ");

  return summary ? `${record.occurredOn} · ${summary}` : `${record.occurredOn} · 已記錄餵食`;
}

function formatWeightTrend(records: LogRecord[]): string {
  const weights = records
    .filter((record) => record.recordType === "weight")
    .map((record) => {
      const value = Number(record.values["weight-value"]);
      const unit = record.values["weight-unit"] || "g";
      if (!Number.isFinite(value)) return null;

      return {
        grams: unit === "kg" ? value * 1000 : value,
        label: `${value} ${unit}`,
        occurredOn: record.occurredOn,
      };
    })
    .filter((record): record is { grams: number; label: string; occurredOn: string } => record !== null)
    .sort((a, b) => b.occurredOn.localeCompare(a.occurredOn));

  if (weights.length === 0) return "等待第一次量測";

  const [latest, previous] = weights;
  if (!previous) return `目前 ${latest.label}`;

  const delta = Math.round(latest.grams - previous.grams);
  const sign = delta > 0 ? "+" : "";
  return `目前 ${latest.label} · ${sign}${delta} g`;
}

function formatShedNotes(records: LogRecord[]): string {
  const record = records.find((candidate) => candidate.recordType === "shed");
  if (!record) return "沒有蛻皮紀錄";

  const stage = record.values["shed-stage"] || legacyShedCompleteToStage(record.values["shed-complete"]);
  const label = shedStageLabels[stage] || "已記錄蛻皮";
  const needsFollowUp = stage === "partial" || stage === "stuck";

  return needsFollowUp ? `需追蹤：${record.occurredOn} · ${label}` : `${record.occurredOn} · ${label}`;
}

function formatFeedingItemsSummary(raw: string | undefined): string {
  if (!raw) return "";

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return "";

    return parsed
      .filter(isFeedingItem)
      .map((item) => [item.quantity, item.unit, item.food].filter(Boolean).join(" "))
      .filter(Boolean)
      .join(" + ");
  } catch {
    return "";
  }
}

function isFeedingItem(value: unknown): value is { food: string; quantity: string; unit: string } {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<{ food: string; quantity: string; unit: string }>;

  return typeof item.food === "string" && typeof item.quantity === "string" && typeof item.unit === "string";
}
