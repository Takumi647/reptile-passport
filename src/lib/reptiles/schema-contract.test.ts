import fs from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";

const migrationPath = path.join(
  process.cwd(),
  "supabase/migrations/202605250001_initial_reptile_passport_schema.sql",
);

describe("initial Supabase schema", () => {
  test("contains core passport tables and future transfer reserve", () => {
    const sql = fs.readFileSync(migrationPath, "utf8");

    for (const table of [
      "animals",
      "animal_genes",
      "husbandry_logs",
      "breeding_events",
      "animal_files",
      "share_links",
      "ownership_transfer_requests",
    ]) {
      expect(sql).toContain(`create table if not exists ${table}`);
    }

    expect(sql).toContain("status text not null default 'draft'");
    expect(sql).toContain("share_link_id uuid references share_links(id)");
  });
});
