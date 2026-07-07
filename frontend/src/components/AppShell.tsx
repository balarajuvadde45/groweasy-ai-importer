"use client";

import { useState } from "react";
import type { AppView } from "@/types";
import { ImporterApp } from "./ImporterApp";
import { ImportHistory } from "./ImportHistory";

export function AppShell() {
  const [view, setView] = useState<AppView>("import");

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-sm font-bold text-white">
              G
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">GrowEasy</p>
              <p className="text-xs text-slate-500">AI CSV Importer</p>
            </div>
          </div>

          <nav className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setView("import")}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                view === "import"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Import
            </button>
            <button
              type="button"
              onClick={() => setView("history")}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                view === "history"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              History
            </button>
          </nav>

          <a
            href="https://groweasy.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden text-sm text-teal-600 hover:text-teal-700 sm:inline"
          >
            groweasy.ai
          </a>
        </div>
      </header>

      <main>{view === "import" ? <ImporterApp /> : <ImportHistory />}</main>

      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-400">
        Software Developer (Full-Time) Assignment Submission
      </footer>
    </div>
  );
}