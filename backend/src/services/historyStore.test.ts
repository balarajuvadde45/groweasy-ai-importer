import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import {
  deleteImportHistory,
  getImportHistory,
  listImportHistory,
  saveImportHistory,
} from "./historyStore.js";

const DATA_DIR = join(import.meta.dirname, "../../data-test");
const HISTORY_FILE = join(DATA_DIR, "import-history.json");

beforeEach(async () => {
  process.env.HISTORY_DATA_DIR = DATA_DIR;
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(HISTORY_FILE, "[]", "utf-8");
});

afterEach(async () => {
  delete process.env.HISTORY_DATA_DIR;
  await rm(DATA_DIR, { recursive: true, force: true });
});

describe("historyStore", () => {
  it("saves and lists import history", async () => {
    const entry = await saveImportHistory({
      fileName: "test.csv",
      result: {
        imported: [],
        skipped: [],
        totalImported: 2,
        totalSkipped: 1,
        totalProcessed: 3,
      },
    });

    const list = await listImportHistory();
    expect(list).toHaveLength(1);
    expect(list[0].id).toBe(entry.id);
    expect(list[0].fileName).toBe("test.csv");
  });

  it("gets and deletes a history entry", async () => {
    const entry = await saveImportHistory({
      fileName: "delete-me.csv",
      result: {
        imported: [],
        skipped: [],
        totalImported: 1,
        totalSkipped: 0,
        totalProcessed: 1,
      },
    });

    const found = await getImportHistory(entry.id);
    expect(found?.fileName).toBe("delete-me.csv");

    const deleted = await deleteImportHistory(entry.id);
    expect(deleted).toBe(true);
    expect(await getImportHistory(entry.id)).toBeNull();
  });
});