import { Flame, CheckCircle2, AlertTriangle, Wrench } from "lucide-react";

const SAMPLE_CATEGORIES = [
  { name: "Documentation", score: 12, max: 20 },
  { name: "Repository Structure", score: 12, max: 15 },
  { name: "Maintenance", score: 14, max: 20 },
  { name: "Developer Experience", score: 10, max: 15 },
  { name: "Testing & CI", score: 7, max: 15 },
  { name: "Metadata", score: 12, max: 15 },
];

export function ExampleReportPreview() {
  return (
    <div className="relative mx-auto max-w-4xl">
      <div className="rounded-2xl border border-zinc-800/90 bg-surface-card p-5 shadow-2xl shadow-black/60 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-ember-500/15 text-ember-400">
              <Flame className="h-4 w-4" />
            </span>
            <div>
              <p className="font-mono text-sm font-semibold text-zinc-100">
                acme-dev/awesome-cli
              </p>
              <p className="text-xs text-zinc-500">
                Illustrative sample report preview
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
              Needs Some Attention
            </span>
            <div className="text-right">
              <span className="text-2xl font-bold tracking-tight text-white">
                67
              </span>
              <span className="text-xs text-zinc-500">/100</span>
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-5">
          <div className="space-y-4 md:col-span-3">
            <div className="rounded-xl border border-ember-500/20 bg-gradient-to-br from-ember-500/10 via-surface-elevated to-surface-elevated p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ember-400">
                Top Roast — README
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-100">
                &ldquo;Your README tells everyone what the project is, then
                politely leaves installing it as an exercise for the
                reader.&rdquo;
              </p>
              <p className="mt-2 text-xs text-zinc-400">
                Evidence: README.md contains 92 words with no installation
                section or fenced code blocks.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-zinc-800/80 bg-surface-elevated/60 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>What works well</span>
                </div>
                <p className="mt-1.5 text-xs text-zinc-400">
                  Clean <code className="text-zinc-300">src/</code> layout, MIT
                  license, and active commits within the last 14 days.
                </p>
              </div>
              <div className="rounded-xl border border-zinc-800/80 bg-surface-elevated/60 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-medium text-amber-400">
                  <Wrench className="h-3.5 w-3.5" />
                  <span>Top priority fix</span>
                </div>
                <p className="mt-1.5 text-xs text-zinc-400">
                  Add installation commands, a minimal usage snippet, and a
                  GitHub Actions test workflow.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-800/80 bg-surface-elevated/50 p-4 md:col-span-2">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-300">
              <span>Category Breakdown</span>
              <span className="text-zinc-500">100 pts</span>
            </div>
            <div className="mt-3 space-y-2.5">
              {SAMPLE_CATEGORIES.map((cat) => {
                const pct = Math.round((cat.score / cat.max) * 100);
                return (
                  <div key={cat.name}>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-zinc-400">{cat.name}</span>
                      <span className="font-mono text-zinc-300">
                        {cat.score}/{cat.max}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                      <div
                        className={`h-full rounded-full ${
                          pct >= 75
                            ? "bg-emerald-500"
                            : pct >= 55
                            ? "bg-ember-500"
                            : "bg-crimson-500"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] text-zinc-500">
              <AlertTriangle className="h-3 w-3 text-zinc-500" />
              <span>Stars &amp; forks are never scored as code quality.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
