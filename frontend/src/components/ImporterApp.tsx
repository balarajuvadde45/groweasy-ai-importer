"use client";

import { useCallback, useEffect, useState } from "react";
import { importCsv, checkHealth } from "@/lib/api";
import { parseCsvFile } from "@/lib/csv";
import type { AppStep, CsvRow, ImportResult } from "@/types";
import { DataTable } from "./DataTable";
import { FileUpload } from "./FileUpload";
import { ImportResults } from "./ImportResults";
import { ProgressBar } from "./ProgressBar";
import { StepIndicator } from "./StepIndicator";

export function ImporterApp() {
  const [step, setStep] = useState<AppStep>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [previewRows, setPreviewRows] = useState<CsvRow[]>([]);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    checkHealth()
      .then((h) => setAiConfigured(h.aiConfigured))
      .catch(() => setAiConfigured(false));
  }, []);

  const handleFileSelect = useCallback(async (selectedFile: File) => {
    setError(null);
    setFile(selectedFile);

    try {
      const { rows, headers: cols } = await parseCsvFile(selectedFile);
      if (rows.length === 0) {
        setError("CSV file has no data rows");
        return;
      }
      setHeaders(cols);
      setPreviewRows(rows);
      setStep("preview");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to parse CSV");
    }
  }, []);

  const handleConfirm = useCallback(async () => {
    if (!file) return;

    setStep("processing");
    setError(null);

    try {
      const importResult = await importCsv(file);
      setResult(importResult);
      setStep("results");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed");
      setStep("preview");
    }
  }, [file]);

  const handleReset = useCallback(() => {
    setStep("upload");
    setFile(null);
    setHeaders([]);
    setPreviewRows([]);
    setResult(null);
    setError(null);
  }, []);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-teal-100 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-teal-800">
          GrowEasy Assignment
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          AI-Powered CSV Importer
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-slate-600">
          Upload any CSV format — Facebook leads, Google Ads, Excel exports, or custom
          spreadsheets. Our AI intelligently maps columns to GrowEasy CRM fields.
        </p>
        {aiConfigured === false && (
          <p className="mt-3 text-sm text-amber-700">
            AI key not configured — using heuristic fallback mapping for demo.
          </p>
        )}
      </div>

      <div className="mb-10">
        <StepIndicator currentStep={step} />
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        {step === "upload" && (
          <div>
            <h2 className="mb-1 text-xl font-semibold text-slate-900">Import Leads via CSV</h2>
            <p className="mb-6 text-sm text-slate-500">
              Upload a CSV file to bulk import leads into your system.
            </p>
            <FileUpload onFileSelect={handleFileSelect} />
          </div>
        )}

        {step === "preview" && (
          <div>
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Preview Uploaded Data</h2>
                <p className="text-sm text-slate-500">
                  {previewRows.length} rows · {headers.length} columns · No AI processing yet
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  className="rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md transition hover:from-orange-600 hover:to-orange-700"
                >
                  Confirm Import
                </button>
              </div>
            </div>
            <DataTable headers={headers} rows={previewRows} maxHeight="480px" />
          </div>
        )}

        {step === "processing" && (
          <div className="py-16">
            <div className="mx-auto max-w-md space-y-8 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-teal-100">
                <svg
                  className="h-10 w-10 animate-spin text-teal-600"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Processing with AI</h2>
                <p className="mt-2 text-sm text-slate-500">
                  Mapping your CSV columns to GrowEasy CRM format in batches...
                </p>
              </div>
              <ProgressBar label="AI Extraction" indeterminate />
            </div>
          </div>
        )}

        {step === "results" && result && (
          <div>
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Import Complete</h2>
                <p className="text-sm text-slate-500">
                  {result.fileName ? `${result.fileName} · ` : ""}
                  Saved to history — view anytime from the History tab
                </p>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
              >
                Import Another File
              </button>
            </div>
            <ImportResults result={result} />
          </div>
        )}
      </div>
    </div>
  );
}