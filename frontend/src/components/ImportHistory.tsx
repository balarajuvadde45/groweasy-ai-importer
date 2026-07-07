"use client";

import { useCallback, useEffect, useState } from "react";
import {
  deleteImportHistoryEntry,
  fetchImportHistory,
  fetchImportHistoryEntry,
} from "@/lib/api";
import type { ImportHistoryEntry, ImportHistorySummary } from "@/types";
import { ImportResults } from "./ImportResults";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function ImportHistory() {
  const [history, setHistory] = useState<ImportHistorySummary[]>([]);
  const [selected, setSelected] = useState<ImportHistoryEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const entries = await fetchImportHistory();
      setHistory(entries);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load history");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleSelect = async (id: string) => {
    if (selected?.id === id) {
      setSelected(null);
      return;
    }

    setDetailLoading(true);
    setError(null);
    try {
      const entry = await fetchImportHistoryEntry(id);
      setSelected(entry);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load import details");
    } finally {
      setDetailLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this import from history?")) return;

    try {
      await deleteImportHistoryEntry(id);
      if (selected?.id === id) setSelected(null);
      await loadHistory();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete history entry");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-teal-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Import History</h1>
        <p className="mt-2 text-slate-600">
          Review past CSV imports, including imported and skipped records.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {history.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
            <svg className="h-7 w-7 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-slate-800">No imports yet</h2>
          <p className="mt-2 text-sm text-slate-500">
            Completed imports will appear here so you can review them later.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((entry) => {
            const isSelected = selected?.id === entry.id;

            return (
              <div
                key={entry.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={() => handleSelect(entry.id)}
                    className="flex-1 text-left"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
                        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" />
                        </svg>
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">{entry.fileName}</p>
                        <p className="mt-1 text-sm text-slate-500">{formatDate(entry.createdAt)}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-800">
                            {entry.totalImported} imported
                          </span>
                          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">
                            {entry.totalSkipped} skipped
                          </span>
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                            {entry.totalProcessed} total
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>

                  <div className="flex gap-2 sm:shrink-0">
                    <button
                      type="button"
                      onClick={() => handleSelect(entry.id)}
                      className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                    >
                      {isSelected ? "Hide Details" : "View Details"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(entry.id)}
                      className="rounded-xl border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {isSelected && (
                  <div className="border-t border-slate-100 bg-slate-50 p-5 sm:p-6">
                    {detailLoading ? (
                      <div className="flex justify-center py-10">
                        <div className="h-8 w-8 animate-spin rounded-full border-2 border-teal-600 border-t-transparent" />
                      </div>
                    ) : selected ? (
                      <ImportResults
                        result={{
                          success: true,
                          imported: selected.imported,
                          skipped: selected.skipped,
                          totalImported: selected.totalImported,
                          totalSkipped: selected.totalSkipped,
                          totalProcessed: selected.totalProcessed,
                        }}
                      />
                    ) : null}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}