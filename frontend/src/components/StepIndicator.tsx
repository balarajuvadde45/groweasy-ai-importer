"use client";

import type { AppStep } from "@/types";

const STEPS: { key: AppStep; label: string; number: number }[] = [
  { key: "upload", label: "Upload CSV", number: 1 },
  { key: "preview", label: "Preview Data", number: 2 },
  { key: "processing", label: "AI Processing", number: 3 },
  { key: "results", label: "View Results", number: 4 },
];

interface StepIndicatorProps {
  currentStep: AppStep;
}

function stepIndex(step: AppStep): number {
  return STEPS.findIndex((s) => s.key === step);
}

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  const current = stepIndex(currentStep);

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-4">
      {STEPS.map((step, index) => {
        const isActive = index === current;
        const isComplete = index < current;

        return (
          <div key={step.key} className="flex items-center gap-2">
            <div className="flex items-center gap-2">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                  isComplete
                    ? "bg-teal-600 text-white"
                    : isActive
                      ? "bg-teal-600 text-white ring-4 ring-teal-100"
                      : "bg-slate-200 text-slate-500"
                }`}
              >
                {isComplete ? (
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  step.number
                )}
              </div>
              <span
                className={`hidden text-sm font-medium sm:inline ${
                  isActive || isComplete ? "text-slate-800" : "text-slate-400"
                }`}
              >
                {step.label}
              </span>
            </div>
            {index < STEPS.length - 1 && (
              <div
                className={`hidden h-0.5 w-8 sm:block md:w-12 ${
                  index < current ? "bg-teal-500" : "bg-slate-200"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}