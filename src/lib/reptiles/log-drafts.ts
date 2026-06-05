import type { RecordTypeId } from "./types";

export const LOG_DRAFTS_STORAGE_KEY = "reptile-passport:log-drafts:v1";
const LOG_DRAFTS_STORAGE_EVENT = "reptile-passport:log-drafts-changed";

export type LogDraft = {
  id: string;
  animalId: string;
  createdAt: string;
  recordType: RecordTypeId;
  values: Record<string, string>;
};

export function readLogDrafts(): LogDraft[] {
  if (typeof window === "undefined") return [];

  return parseLogDraftsSnapshot(readLogDraftsSnapshot());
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
  window.dispatchEvent(new Event(LOG_DRAFTS_STORAGE_EVENT));
  return nextDraft;
}

export function readLogDraftsSnapshot(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(LOG_DRAFTS_STORAGE_KEY);
}

export function parseLogDraftsSnapshot(raw: string | null): LogDraft[] {
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LogDraft[]) : [];
  } catch {
    return [];
  }
}

export function subscribeToLogDrafts(listener: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;

  const handleStorage = (event: StorageEvent) => {
    if (event.key === LOG_DRAFTS_STORAGE_KEY) listener();
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(LOG_DRAFTS_STORAGE_EVENT, listener);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(LOG_DRAFTS_STORAGE_EVENT, listener);
  };
}

function createDraftId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `draft-${Date.now()}`;
}
