import type { RecordTypeId } from "./types";

export const LOG_RECORDS_STORAGE_KEY = "reptile-passport:log-records:v1";
export const LEGACY_LOG_DRAFTS_STORAGE_KEY = "reptile-passport:log-drafts:v1";

const LOG_RECORDS_STORAGE_EVENT = "reptile-passport:log-records-changed";
const LEGACY_LOG_DRAFTS_STORAGE_EVENT = "reptile-passport:log-drafts-changed";

export type LogRecord = {
  id: string;
  animalId: string;
  createdAt: string;
  occurredOn: string;
  recordType: RecordTypeId;
  values: Record<string, string>;
};

type LegacyLogDraft = {
  id: string;
  animalId: string;
  createdAt: string;
  recordType: RecordTypeId;
  values: Record<string, string>;
};

export function appendLogRecord(record: Omit<LogRecord, "createdAt" | "id">): LogRecord {
  const nextRecord: LogRecord = {
    ...record,
    createdAt: new Date().toISOString(),
    id: createRecordId(),
  };

  if (typeof window === "undefined") return nextRecord;

  const records = parseStoredRecords(window.localStorage.getItem(LOG_RECORDS_STORAGE_KEY));
  window.localStorage.setItem(LOG_RECORDS_STORAGE_KEY, JSON.stringify([...records, nextRecord]));
  window.dispatchEvent(new Event(LOG_RECORDS_STORAGE_EVENT));
  return nextRecord;
}

export function deleteLogRecord(recordId: string): boolean {
  if (typeof window === "undefined") return false;

  const records = parseStoredRecords(window.localStorage.getItem(LOG_RECORDS_STORAGE_KEY));
  const legacyDrafts = parseStoredLegacyDrafts(window.localStorage.getItem(LEGACY_LOG_DRAFTS_STORAGE_KEY));
  const nextRecords = records.filter((record) => record.id !== recordId);
  const nextLegacyDrafts = legacyDrafts.filter((draft) => draft.id !== recordId);
  const deleted = nextRecords.length !== records.length || nextLegacyDrafts.length !== legacyDrafts.length;

  if (!deleted) return false;

  writeRecordStores(nextRecords, nextLegacyDrafts);
  return true;
}

export function updateLogRecord(updatedRecord: LogRecord): boolean {
  if (typeof window === "undefined") return false;

  const records = parseStoredRecords(window.localStorage.getItem(LOG_RECORDS_STORAGE_KEY));
  const legacyDrafts = parseStoredLegacyDrafts(window.localStorage.getItem(LEGACY_LOG_DRAFTS_STORAGE_KEY));
  const recordIndex = records.findIndex((record) => record.id === updatedRecord.id);

  if (recordIndex >= 0) {
    const nextRecords = records.map((record) => (record.id === updatedRecord.id ? updatedRecord : record));
    writeRecordStores(nextRecords, legacyDrafts);
    return true;
  }

  const legacyDraftIndex = legacyDrafts.findIndex((draft) => draft.id === updatedRecord.id);
  if (legacyDraftIndex >= 0) {
    writeRecordStores(
      [...records, updatedRecord],
      legacyDrafts.filter((draft) => draft.id !== updatedRecord.id),
    );
    return true;
  }

  return false;
}

export function deleteDuplicateLogRecordsForAnimal(animalId: string): number {
  if (typeof window === "undefined") return 0;

  const records = parseStoredRecords(window.localStorage.getItem(LOG_RECORDS_STORAGE_KEY));
  const legacyDrafts = parseStoredLegacyDrafts(window.localStorage.getItem(LEGACY_LOG_DRAFTS_STORAGE_KEY));
  const seen = new Set<string>();
  const duplicateRecordIds = new Set<string>();
  const duplicateLegacyDraftIds = new Set<string>();

  for (const record of records) {
    if (record.animalId !== animalId) continue;

    const key = createDuplicateKey(record);
    if (seen.has(key)) {
      duplicateRecordIds.add(record.id);
    } else {
      seen.add(key);
    }
  }

  for (const draft of legacyDrafts) {
    if (draft.animalId !== animalId) continue;

    const key = createDuplicateKey(convertLegacyDraftToRecord(draft));
    if (seen.has(key)) {
      duplicateLegacyDraftIds.add(draft.id);
    } else {
      seen.add(key);
    }
  }

  const removedCount = duplicateRecordIds.size + duplicateLegacyDraftIds.size;
  if (removedCount === 0) return 0;

  writeRecordStores(
    records.filter((record) => !duplicateRecordIds.has(record.id)),
    legacyDrafts.filter((draft) => !duplicateLegacyDraftIds.has(draft.id)),
  );
  return removedCount;
}

export function readLogRecordsSnapshot(): string | null {
  if (typeof window === "undefined") return null;

  const records = parseStoredRecords(window.localStorage.getItem(LOG_RECORDS_STORAGE_KEY));
  const legacyRecords = parseLegacyDrafts(window.localStorage.getItem(LEGACY_LOG_DRAFTS_STORAGE_KEY));
  if (records.length === 0 && legacyRecords.length === 0) return null;

  return JSON.stringify([...records, ...legacyRecords]);
}

export function parseLogRecordsSnapshot(raw: string | null): LogRecord[] {
  return parseStoredRecords(raw);
}

export function subscribeToLogRecords(listener: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;

  const handleStorage = (event: StorageEvent) => {
    if (event.key === LOG_RECORDS_STORAGE_KEY || event.key === LEGACY_LOG_DRAFTS_STORAGE_KEY) {
      listener();
    }
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(LOG_RECORDS_STORAGE_EVENT, listener);
  window.addEventListener(LEGACY_LOG_DRAFTS_STORAGE_EVENT, listener);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(LOG_RECORDS_STORAGE_EVENT, listener);
    window.removeEventListener(LEGACY_LOG_DRAFTS_STORAGE_EVENT, listener);
  };
}

function parseStoredRecords(raw: string | null): LogRecord[] {
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(isLogRecord);
  } catch {
    return [];
  }
}

function parseLegacyDrafts(raw: string | null): LogRecord[] {
  return parseStoredLegacyDrafts(raw).map(convertLegacyDraftToRecord);
}

function parseStoredLegacyDrafts(raw: string | null): LegacyLogDraft[] {
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(isLegacyLogDraft);
  } catch {
    return [];
  }
}

function convertLegacyDraftToRecord(draft: LegacyLogDraft): LogRecord {
  return {
    ...draft,
    occurredOn: draft.values[`${draft.recordType}-date`] || draft.createdAt.slice(0, 10),
  };
}

function isLogRecord(value: unknown): value is LogRecord {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<LogRecord>;

  return (
    typeof candidate.id === "string" &&
    typeof candidate.animalId === "string" &&
    typeof candidate.createdAt === "string" &&
    typeof candidate.occurredOn === "string" &&
    typeof candidate.recordType === "string" &&
    typeof candidate.values === "object" &&
    candidate.values !== null
  );
}

function isLegacyLogDraft(value: unknown): value is LegacyLogDraft {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<LegacyLogDraft>;

  return (
    typeof candidate.id === "string" &&
    typeof candidate.animalId === "string" &&
    typeof candidate.createdAt === "string" &&
    typeof candidate.recordType === "string" &&
    typeof candidate.values === "object" &&
    candidate.values !== null
  );
}

function createRecordId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `record-${Date.now()}`;
}

function writeRecordStores(records: LogRecord[], legacyDrafts: LegacyLogDraft[]): void {
  window.localStorage.setItem(LOG_RECORDS_STORAGE_KEY, JSON.stringify(records));
  window.localStorage.setItem(LEGACY_LOG_DRAFTS_STORAGE_KEY, JSON.stringify(legacyDrafts));
  window.dispatchEvent(new Event(LOG_RECORDS_STORAGE_EVENT));
  window.dispatchEvent(new Event(LEGACY_LOG_DRAFTS_STORAGE_EVENT));
}

function createDuplicateKey(record: LogRecord): string {
  return JSON.stringify({
    animalId: record.animalId,
    occurredOn: record.occurredOn,
    recordType: record.recordType,
    values: Object.fromEntries(Object.entries(record.values).sort(([a], [b]) => a.localeCompare(b))),
  });
}
