"use client";

import type { ImportResult } from "@/types";
import { DataTable } from "./DataTable";

const CRM_HEADERS = [
  "created_at",
  "name",
  "email",
  "country_code",
  "mobile_without_country_code",
  "company",
  "city",
  "state",
  "country",
  "lead_owner",
  "crm_status",
  "crm_note",
  "data_source",
  "possession_time",
  "description",
];

interface ImportResultsProps {
  result: ImportResult;
}

export function ImportResults({ result }: ImportResultsProps) {
  const importedRows = result.imported.map((record) =>
    Object.fromEntries(CRM_HEADERS.map((h) => [h, record[h as keyof typeof record] ?? ""])),
  );

  const skippedRows = result.skipped.map((s) => ({
    row: String(s.rowIndex + 1),
    reason: s.reason,
    ...s.originalData,
  }));

  const skippedHeaders = [
    "row",
    "reason",
    ...Object.keys(result.skipped[0]?.originalData ?? {}),
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-6 py-5">
          <p className="text-sm font-medium text-emerald-700">Total Imported</p>
          <p className="mt-1 text-3xl font-bold text-emerald-900">{result.totalImported}</p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-6 py-5">
          <p className="text-sm font-medium text-amber-700">Total Skipped</p>
          <p className="mt-1 text-3xl font-bold text-amber-900">{result.totalSkipped}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-5">
          <p className="text-sm font-medium text-slate-600">Total Processed</p>
          <p className="mt-1 text-3xl font-bold text-slate-900">{result.totalProcessed}</p>
        </div>
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900">
            Successfully Parsed Records
          </h3>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800">
            {result.totalImported} records
          </span>
        </div>

        {result.imported.length > 0 ? (
          <DataTable headers={CRM_HEADERS} rows={importedRows} maxHeight="480px" />
        ) : (
          <p className="text-sm text-slate-500">No records were successfully imported.</p>
        )}
      </section>

      {result.skipped.length > 0 && (
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900">Skipped Records</h3>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
              {result.totalSkipped} records
            </span>
          </div>
          <DataTable
            headers={skippedHeaders}
            rows={skippedRows}
            maxHeight="320px"
            emptyMessage="No skipped records"
          />
        </section>
      )}
    </div>
  );
}