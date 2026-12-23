"use client";

import { Flame, RefreshCw, Wrench } from "lucide-react";
import type { RoastBundle } from "@/types/report";

interface RoastSectionProps {
  roast: RoastBundle;
  onRoastAgain: () => void;
  reRoasting: boolean;
}

export function RoastSection({
  roast,
  onRoastAgain,
  reRoasting,
}: RoastSectionProps) {
  return (
    <section className="rounded-2xl border border-ember-500/25 bg-gradient-to-b from-ember-500/[0.07] via-surface-card to-surface-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ember-500/15 text-ember-400">
            <Flame className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-white">
              The Honest Roast
            </h2>
            <p className="text-xs text-zinc-400">
              100% grounded in verified repository findings — zero fabricated
              criticism.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRoastAgain}
          disabled={reRoasting}
          className="inline-flex items-center gap-2 rounded-xl border border-ember-500/40 bg-ember-500/10 px-4 py-2 text-xs font-semibold text-ember-300 transition-colors hover:bg-ember-500/20 disabled:opacity-50"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${reRoasting ? "animate-spin" : ""}`}
          />
          <span>
            Roast Again ({roast.variantSeed + 1}/{roast.totalVariants})
          </span>
        </button>
      </div>

      <div className="mt-5 rounded-xl border border-zinc-800 bg-surface-elevated/80 p-5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-ember-400">
          Headline Verdict
        </p>
        <p className="mt-2 text-lg font-medium leading-snug text-white sm:text-xl">
          &ldquo;{roast.headline}&rdquo;
        </p>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {roast.items.map((item) => (
          <article
            key={item.id}
            className="flex flex-col justify-between rounded-xl border border-zinc-800/90 bg-surface-elevated/50 p-5"
          >
            <div>
              <span className="inline-block rounded-md bg-zinc-900 border border-zinc-800 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-ember-400">
                {item.category}
              </span>
              <p className="mt-3 text-sm font-medium leading-relaxed text-zinc-100">
                &ldquo;{item.roast}&rdquo;
              </p>
              <p className="mt-3 rounded-lg bg-zinc-950/70 px-3 py-2 font-mono text-[11px] text-zinc-400">
                Finding: {item.finding}
              </p>
              <p className="mt-2.5 text-xs leading-relaxed text-zinc-400">
                {item.explanation}
              </p>
            </div>

            <div className="mt-4 flex items-start gap-2 border-t border-zinc-800/80 pt-3 text-xs text-zinc-300">
              <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-400" />
              <span>{item.improvement}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
