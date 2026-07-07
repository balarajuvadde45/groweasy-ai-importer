import type { ImportHistoryEntry, ImportHistorySummary, ImportResult } from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export async function importCsv(file: File): Promise<ImportResult> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE}/api/import`, {
    method: "POST",
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error ?? "Import failed");
  }

  return data as ImportResult;
}

export async function checkHealth(): Promise<{ status: string; aiConfigured: boolean }> {
  const response = await fetch(`${API_BASE}/api/health`);
  if (!response.ok) {
    throw new Error("Backend unavailable");
  }
  return response.json();
}

export async function fetchImportHistory(): Promise<ImportHistorySummary[]> {
  const response = await fetch(`${API_BASE}/api/history`);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error ?? "Failed to load history");
  }

  return data.history as ImportHistorySummary[];
}

export async function fetchImportHistoryEntry(id: string): Promise<ImportHistoryEntry> {
  const response = await fetch(`${API_BASE}/api/history/${id}`);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error ?? "Failed to load history entry");
  }

  return data.entry as ImportHistoryEntry;
}

export async function deleteImportHistoryEntry(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/api/history/${id}`, { method: "DELETE" });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error ?? "Failed to delete history entry");
  }
}