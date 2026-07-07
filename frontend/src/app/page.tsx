import { ImporterApp } from "@/components/ImporterApp";

export default function Home() {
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
          <a
            href="https://groweasy.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-teal-600 hover:text-teal-700"
          >
            groweasy.ai
          </a>
        </div>
      </header>
      <main>
        <ImporterApp />
      </main>
      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-400">
        Software Developer (Full-Time) Assignment Submission
      </footer>
    </div>
  );
}