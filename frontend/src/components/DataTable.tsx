"use client";

interface DataTableProps {
  headers: string[];
  rows: Record<string, string>[];
  maxHeight?: string;
  emptyMessage?: string;
}

export function DataTable({
  headers,
  rows,
  maxHeight = "420px",
  emptyMessage = "No data to display",
}: DataTableProps) {
  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center text-sm text-slate-500">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div
      className="overflow-auto rounded-xl border border-slate-200 shadow-sm"
      style={{ maxHeight }}
    >
      <table className="min-w-full border-collapse text-left text-sm">
        <thead className="sticky top-0 z-10 bg-slate-900 text-xs uppercase tracking-wider text-white">
          <tr>
            <th className="whitespace-nowrap px-4 py-3 font-semibold">#</th>
            {headers.map((header) => (
              <th key={header} className="whitespace-nowrap px-4 py-3 font-semibold">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {rows.map((row, index) => (
            <tr key={index} className="hover:bg-teal-50/40 transition-colors">
              <td className="whitespace-nowrap px-4 py-2.5 text-slate-400">{index + 1}</td>
              {headers.map((header) => (
                <td key={header} className="whitespace-nowrap px-4 py-2.5 text-slate-700">
                  {row[header] || <span className="text-slate-300">—</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}