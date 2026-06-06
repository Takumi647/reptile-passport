import { beforeEach, describe, expect, test } from "vitest";
import {
  LEGACY_LOG_DRAFTS_STORAGE_KEY,
  LOG_RECORDS_STORAGE_KEY,
  updateLogRecord,
  type LogRecord,
} from "./log-records";

describe("log records storage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("updates an existing saved log record", () => {
    const record = makeRecord("weight-1", "weight", "2026-04-13", {
      "weight-date": "2026-04-13",
      "weight-unit": "g",
      "weight-value": "125",
    });
    localStorage.setItem(LOG_RECORDS_STORAGE_KEY, JSON.stringify([record]));

    const updated = updateLogRecord({
      ...record,
      values: {
        "weight-date": "2026-04-13",
        "weight-unit": "kg",
        "weight-value": "140",
      },
    });

    expect(updated).toBe(true);
    expect(JSON.parse(localStorage.getItem(LOG_RECORDS_STORAGE_KEY) ?? "[]")).toEqual([
      {
        ...record,
        values: {
          "weight-date": "2026-04-13",
          "weight-unit": "kg",
          "weight-value": "140",
        },
      },
    ]);
  });

  test("migrates a legacy draft into an editable saved log record", () => {
    localStorage.setItem(
      LEGACY_LOG_DRAFTS_STORAGE_KEY,
      JSON.stringify([
        {
          animalId: "mochi",
          createdAt: "2026-04-13T05:00:00.000Z",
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

    const updated = updateLogRecord({
      animalId: "mochi",
      createdAt: "2026-04-13T05:00:00.000Z",
      id: "draft-1",
      occurredOn: "2026-04-14",
      recordType: "feeding",
      values: {
        "feeding-date": "2026-04-14",
        "feeding-food": "跳跳",
        "feeding-result": "ate",
      },
    });

    expect(updated).toBe(true);
    expect(JSON.parse(localStorage.getItem(LEGACY_LOG_DRAFTS_STORAGE_KEY) ?? "[]")).toEqual([]);
    expect(JSON.parse(localStorage.getItem(LOG_RECORDS_STORAGE_KEY) ?? "[]")).toEqual([
      {
        animalId: "mochi",
        createdAt: "2026-04-13T05:00:00.000Z",
        id: "draft-1",
        occurredOn: "2026-04-14",
        recordType: "feeding",
        values: {
          "feeding-date": "2026-04-14",
          "feeding-food": "跳跳",
          "feeding-result": "ate",
        },
      },
    ]);
  });
});

function makeRecord(
  id: string,
  recordType: LogRecord["recordType"],
  occurredOn: string,
  values: Record<string, string>,
): LogRecord {
  return {
    animalId: "mochi",
    createdAt: `${occurredOn}T05:00:00.000Z`,
    id,
    occurredOn,
    recordType,
    values,
  };
}
