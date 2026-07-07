import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { randomUUID } from "node:crypto";
import type { CrmRecord, ImportResult, SkippedRecord } from "../types.js";

export interface ImportHistoryEntry {
  id: string;
  fileName: string;
  createdAt: string;
  totalImported: number;
  totalSkipped: number;
  totalProcessed: number;
  imported: CrmRecord[];
  skipped: SkippedRecord[];
}

export interface SaveImportInput {
  fileName: string;
  result: Omit<ImportResult, "success">;
}

function getDataDir(): string {
  return process.env.HISTORY_DATA_DIR ?? join(import.meta.dirname, "../../data");
}

function getHistoryFile(): string {
  return join(getDataDir(), "import-history.json");
}

async function ensureDataFile(): Promise<ImportHistoryEntry[]> {
  const dataDir = getDataDir();
  const historyFile = getHistoryFile();
  await mkdir(dataDir, { recursive: true });

  try {
    const raw = await readFile(historyFile, "utf-8");
    const parsed = JSON.parse(raw) as ImportHistoryEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    await writeFile(historyFile, "[]", "utf-8");
    return [];
  }
}

async function writeHistory(entries: ImportHistoryEntry[]): Promise<void> {
  const historyFile = getHistoryFile();
  await mkdir(dirname(historyFile), { recursive: true });
  await writeFile(historyFile, JSON.stringify(entries, null, 2), "utf-8");
}

export async function saveImportHistory(input: SaveImportInput): Promise<ImportHistoryEntry> {
  const entries = await ensureDataFile();

  const entry: ImportHistoryEntry = {
    id: randomUUID(),
    fileName: input.fileName,
    createdAt: new Date().toISOString(),
    totalImported: input.result.totalImported,
    totalSkipped: input.result.totalSkipped,
    totalProcessed: input.result.totalProcessed,
    imported: input.result.imported,
    skipped: input.result.skipped,
  };

  entries.unshift(entry);
  await writeHistory(entries);
  return entry;
}

export async function listImportHistory(): Promise<ImportHistoryEntry[]> {
  return ensureDataFile();
}

export async function getImportHistory(id: string): Promise<ImportHistoryEntry | null> {
  const entries = await ensureDataFile();
  return entries.find((entry) => entry.id === id) ?? null;
}

export async function deleteImportHistory(id: string): Promise<boolean> {
  const entries = await ensureDataFile();
  const next = entries.filter((entry) => entry.id !== id);

  if (next.length === entries.length) {
    return false;
  }

  await writeHistory(next);
  return true;
}