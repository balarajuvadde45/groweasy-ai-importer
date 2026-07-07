import { parse } from "csv-parse/sync";
import type { CsvRow } from "../types.js";

export function parseCsv(buffer: Buffer): CsvRow[] {
  const text = buffer.toString("utf-8").replace(/^\uFEFF/, "");

  const records = parse(text, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    relax_column_count: true,
    relax_quotes: true,
  }) as CsvRow[];

  return records.map((row) => {
    const normalized: CsvRow = {};
    for (const [key, value] of Object.entries(row)) {
      normalized[key.trim()] = typeof value === "string" ? value.trim() : String(value ?? "");
    }
    return normalized;
  });
}