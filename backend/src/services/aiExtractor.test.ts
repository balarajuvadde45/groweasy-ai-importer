import { describe, expect, it } from "vitest";
import { parseCsv } from "./csvParser.js";
import { extractCrmRecords } from "./aiExtractor.js";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const SAMPLE_DIR = join(import.meta.dirname, "../../../sample-data");

describe("extractCrmRecords (heuristic)", () => {
  it("imports google ads export with correct statuses and sources", async () => {
    const csv = readFileSync(join(SAMPLE_DIR, "google_ads_export.csv"));
    const rows = parseCsv(csv);
    const result = await extractCrmRecords(rows);

    expect(result.totalProcessed).toBe(4);
    expect(result.totalImported).toBe(4);
    expect(result.totalSkipped).toBe(0);
    expect(result.imported[0].name).toBe("John Doe");
    expect(result.imported[0].crm_status).toBe("GOOD_LEAD_FOLLOW_UP");
    expect(result.imported[0].data_source).toBe("leads_on_demand");
  });

  it("skips records without email or mobile", async () => {
    const csv = readFileSync(join(SAMPLE_DIR, "real_estate_crm.csv"));
    const rows = parseCsv(csv);
    const result = await extractCrmRecords(rows);

    expect(result.totalProcessed).toBe(5);
    expect(result.totalImported).toBe(4);
    expect(result.totalSkipped).toBe(1);
    expect(result.skipped[0].reason.toLowerCase()).toMatch(/email|mobile/);
  });

  it("maps facebook leads format correctly", async () => {
    const csv = readFileSync(join(SAMPLE_DIR, "facebook_leads.csv"));
    const rows = parseCsv(csv);
    const result = await extractCrmRecords(rows);

    expect(result.totalImported).toBe(6);
    expect(result.imported[0].name).toBe("Rahul Mohammad");
    expect(result.imported[0].email).toBe("rahil@test.com");
  });
});