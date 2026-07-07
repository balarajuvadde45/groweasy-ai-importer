"use client";

interface ProgressBarProps {
  label: string;
  progress?: number;
  indeterminate?: boolean;
}

export function ProgressBar({ label, progress = 0, indeterminate }: ProgressBarProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-slate-700">{label}</span>
        {!indeterminate && <span className="text-slate-500">{Math.round(progress)}%</span>}
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-200">
        <div
          className={`h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 transition-all duration-300 ${
            indeterminate ? "animate-pulse w-full" : ""
          }`}
          style={indeterminate ? undefined : { width: `${progress}%` }}
        />
      </div>
      {indeterminate && (
        <p className="text-center text-xs text-slate-500 animate-pulse">
          AI is mapping your CSV fields to GrowEasy CRM format...
        </p>
      )}
    </div>
  );
}