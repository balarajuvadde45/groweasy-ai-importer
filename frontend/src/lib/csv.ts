import Papa from "papaparse";
import type { CsvRow } from "@/types";

export function parseCsvFile(file: File): Promise<{ rows: CsvRow[]; headers: string[] }> {
  return new Promise((resolve, reject) => {
    Papa.parse<CsvRow>(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim(),
      complete: (results) => {
        const rows = (results.data as CsvRow[]).map((row) => {
          const normalized: CsvRow = {};
          for (const [key, value] of Object.entries(row)) {
            normalized[key] = typeof value === "string" ? value.trim() : String(value ?? "");
          }
          return normalized;
        });

        const headers = results.meta.fields ?? Object.keys(rows[0] ?? {});
        resolve({ rows, headers });
      },
      error: (error) => reject(new Error(error.message)),
    });
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}