import {
  AlertTriangle,
  CheckCircle2,
  Info,
  ShieldAlert,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import type { RepositoryAnalysisResult } from "@/types/analysis";

export function FindingsAndImprovements({
  analysis,
}: {
  analysis: RepositoryAnalysisResult;
}) {
  return (
    <div className="space-y-6">
      {/* E. Actual Technical Findings & G. Positive Findings */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-zinc-800/90 bg-surface-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">
              Technical Findings
            </h2>
            <span className="font-mono text-xs text-zinc-500">
              {analysis.findings.length} item(s)
            </span>
          </div>

          {analysis.findings.length === 0 ? (
            <p className="mt-4 text-sm text-zinc-400">
              No major technical issues were flagged across the inspected
              categories.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {analysis.findings.map((finding) => (
                <li
                  key={finding.id}
                  className="rounded-xl border border-zinc-800/80 bg-surface-elevated/50 p-4"
                >
                  <div className="flex items-start gap-2.5">
                    {finding.severity === "critical" ? (
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-crimson-500" />
                    ) : finding.severity === "warning" ? (
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    ) : (
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-zinc-100">
                        {finding.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                        {finding.evidence}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-zinc-800/90 bg-surface-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">
              Positive Findings
            </h2>
            <span className="font-mono text-xs text-emerald-400">
              {analysis.positives.length} strength(s)
            </span>
          </div>

          {analysis.positives.length === 0 ? (
            <p className="mt-4 text-sm text-zinc-400">
              Add a README, license, .gitignore, and tests to start lighting up
              your strengths list.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {analysis.positives.map((pos) => (
                <li
                  key={pos.id}
                  className="rounded-xl border border-emerald-500/15 bg-emerald-500/[0.04] p-4"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <div>
                      <p className="text-sm font-medium text-zinc-100">
                        {pos.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                        {pos.evidence}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* F. Recommended Improvements */}
      <section className="rounded-2xl border border-zinc-800/90 bg-surface-card p-6">
        <div className="flex items-center gap-2.5">
          <Wrench className="h-5 w-5 text-violet-400" />
          <h2 className="text-lg font-semibold text-white">
            Recommended Improvements
          </h2>
        </div>

        {analysis.improvements.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-400">
            This repository covers all core hygiene checks. Keep dependencies,
            tests, and release notes current.
          </p>
        ) : (
          <ol className="mt-4 grid gap-3 sm:grid-cols-2">
            {analysis.improvements.map((imp, idx) => (
              <li
                key={`${imp.category}-${idx}`}
                className="rounded-xl border border-zinc-800/80 bg-surface-elevated/50 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-zinc-500">
                    0{idx + 1}
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                      imp.priority === "high"
                        ? "bg-crimson-500/15 text-red-300"
                        : imp.priority === "medium"
                        ? "bg-amber-500/15 text-amber-300"
                        : "bg-zinc-800 text-zinc-300"
                    }`}
                  >
                    {imp.priority} priority
                  </span>
                </div>
                <p className="mt-2 text-sm font-medium text-zinc-100">
                  {imp.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  {imp.detail}
                </p>
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* Security & Analysis Limitations Disclosure */}
      <section className="rounded-2xl border border-zinc-800/80 bg-zinc-950/70 p-5 text-xs text-zinc-400">
        <div className="flex items-center gap-2 text-zinc-300 font-medium">
          <ShieldCheck className="h-4 w-4 text-zinc-400" />
          <span>Analysis Scope &amp; Limitations</span>
        </div>
        <ul className="mt-2.5 list-disc space-y-1 pl-5">
          {analysis.security.disclosures.map((d, i) => (
            <li key={`sec-${i}`}>{d}</li>
          ))}
          {analysis.limitations.map((lim, i) => (
            <li key={`lim-${i}`}>{lim}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
