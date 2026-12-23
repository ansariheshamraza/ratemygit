"use client";

import { CheckCircle2, Flame, Loader2 } from "lucide-react";
import { ANALYSIS_STAGES } from "@/lib/constants";
import type { AnalysisStageId } from "@/types/report";

interface AnalysisProgressProps {
  repoLabel: string;
  currentStage: AnalysisStageId;
  progress: number;
  statusMessage: string;
}

export function AnalysisProgress({
  repoLabel,
  currentStage,
  progress,
  statusMessage,
}: AnalysisProgressProps) {
  const currentIdx = ANALYSIS_STAGES.findIndex((s) => s.id === currentStage);

  return (
    <div className="mx-auto max-w-xl py-12 px-4 sm:py-20">
      <div className="rounded-2xl border border-zinc-800 bg-surface-card p-6 shadow-2xl shadow-black/60 sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ember-500/15 text-ember-400">
            <Flame className="h-5 w-5 animate-pulse" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              Inspecting Repository
            </p>
            <p className="truncate font-mono text-sm font-semibold text-zinc-100">
              {repoLabel}
            </p>
          </div>
        </div>

        <div className="mt-6">
          <div className="flex items-center justify-between text-xs">
            <span className="text-zinc-300">{statusMessage}</span>
            <span className="font-mono text-zinc-400">{progress}%</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-ember-500 to-crimson-500 transition-all duration-300"
              style={{ width: `${Math.max(8, progress)}%` }}
            />
          </div>
        </div>

        <ol className="mt-6 space-y-2.5">
          {ANALYSIS_STAGES.map((stage, idx) => {
            const done = idx < currentIdx;
            const active = idx === currentIdx;
            return (
              <li
                key={stage.id}
                className={`flex items-center gap-3 rounded-xl px-3 py-2 text-xs transition-colors sm:text-sm ${
                  active
                    ? "bg-zinc-900 text-white border border-zinc-800"
                    : done
                    ? "text-zinc-400"
                    : "text-zinc-600"
                }`}
              >
                {done ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                ) : active ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-ember-400" />
                ) : (
                  <span className="h-4 w-4 shrink-0 rounded-full border border-zinc-800" />
                )}
                <span>{stage.label}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
