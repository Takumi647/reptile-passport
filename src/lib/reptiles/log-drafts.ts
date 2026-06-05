import type { RecordTypeId } from "./types";

export const LOG_DRAFTS_STORAGE_KEY = "reptile-passport:log-drafts:v1";

export type LogDraft = {
  id: string;
  animalId: string;
  createdAt: string;
  recordType: RecordTypeId;
  values: Record<string, string>;
};

export function readLogDrafts(): LogDraft[] {
  if (typeof window === "undefined") return [];

  const raw = window.localStorage.getItem(LOG_DRAFTS_STORAGE_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LogDraft[]) : [];
  } catch {
    return [];
  }
}

export function appendLogDraft(draft: Omit<LogDraft, "createdAt" | "id">): LogDraft {
  const nextDraft: LogDraft = {
    ...draft,
    createdAt: new Date().toISOString(),
    id: createDraftId(),
  };

  if (typeof window === "undefined") return nextDraft;

  const drafts = readLogDrafts();
  window.localStorage.setItem(LOG_DRAFTS_STORAGE_KEY, JSON.stringify([...drafts, nextDraft]));
  return nextDraft;
}

function createDraftId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `draft-${Date.now()}`;
}
