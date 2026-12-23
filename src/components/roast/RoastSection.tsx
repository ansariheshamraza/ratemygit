"use client";

import { Flame, RefreshCw, Wrench, Quote } from "lucide-react";
import type { RoastBundle, RoastCategoryName } from "@/types/report";

interface RoastSectionProps {
  roast: RoastBundle;
  onRoastAgain: () => void;
  reRoasting: boolean;
}

const CATEGORY_STYLES: Record<
  RoastCategoryName,
  { badge: string; border: string; quoteBg: string }
> = {
  "README Roast": {
    badge: "bg-ember-500/20 text-ember-300 border-ember-500/40",
    border: "border-l-ember-500",
    quoteBg: "bg-ember-500/[0.07] border-ember-500/25",
  },
  "Documentation Roast": {
    badge: "bg-amber-500/20 text-amber-300 border-amber-500/40",
    border: "border-l-amber-400",
    quoteBg: "bg-amber-500/[0.07] border-amber-500/25",
  },
  "Maintenance Roast": {
    badge: "bg-crimson-500/20 text-red-300 border-crimson-500/40",
    border: "border-l-crimson-500",
    quoteBg: "bg-crimson-500/[0.07] border-crimson-500/25",
  },
  "Code Structure Roast": {
    badge: "bg-violet-500/20 text-violet-300 border-violet-500/40",
    border: "border-l-violet-400",
    quoteBg: "bg-violet-500/[0.07] border-violet-500/25",
  },
  "Developer Experience Roast": {
    badge: "bg-sky-500/20 text-sky-300 border-sky-500/40",
    border: "border-l-sky-400",
    quoteBg: "bg-sky-500/[0.07] border-sky-500/25",
  },
  "Overall Repository Roast": {
    badge: "bg-pink-500/20 text-pink-300 border-pink-500/40",
    border: "border-l-pink-500",
    quoteBg: "bg-pink-500/[0.07] border-pink-500/25",
  },
};

export function RoastSection({
  roast,
  onRoastAgain,
  reRoasting,
}: RoastSectionProps) {
  return (
    <section className="relative overflow-hidden rounded-3xl border-2 border-ember-500/50 bg-gradient-to-b from-ember-500/[0.14] via-surface-card to-surface-card p-6 shadow-2xl shadow-ember-500/10 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-ember-500 to-crimson-600 text-white shadow-lg shadow-ember-500/30">
            <Flame className="h-6 w-6" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-extrabold tracking-tight text-white">
                The Honest Roast
              </h2>
              <span className="rounded-full bg-ember-500/20 border border-ember-400/40 px-2.5 py-0.5 text-xs font-bold text-ember-200">
                Brutal Mode
              </span>
            </div>
            <p className="mt-0.5 text-sm text-zinc-300">
              100% grounded in verified repository findings — every roasted line
              maps to real evidence.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRoastAgain}
          disabled={reRoasting}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-ember-500 to-crimson-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-ember-600/25 transition-all hover:brightness-110 disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${reRoasting ? "animate-spin" : ""}`}
          />
          <span>
            Roast Again ({roast.variantSeed + 1}/{roast.totalVariants})
          </span>
        </button>
      </div>

      {/* Highlighted Headline Verdict */}
      <div className="mt-6 rounded-2xl border-2 border-ember-400/60 bg-gradient-to-r from-ember-500/20 via-crimson-500/15 to-violet-500/15 p-6 shadow-lg shadow-ember-500/10">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-ember-300">
          <Quote className="h-4 w-4 text-ember-400" />
          <span>Headline Roast Verdict</span>
        </div>
        <p className="mt-2.5 text-xl font-bold leading-snug text-white sm:text-2xl">
          &ldquo;{roast.headline}&rdquo;
        </p>
      </div>

      {/* Category Roast Cards */}
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {roast.items.map((item) => {
          const style = CATEGORY_STYLES[item.category];
          return (
            <article
              key={item.id}
              className={`flex flex-col justify-between rounded-2xl border border-zinc-800 border-l-4 ${style.border} bg-surface-elevated/90 p-5 shadow-md sm:p-6`}
            >
              <div>
                <span
                  className={`inline-block rounded-lg border px-3 py-1 text-xs font-bold uppercase tracking-wide ${style.badge}`}
                >
                  {item.category}
                </span>

                {/* Highlighted Roast Line Box */}
                <div
                  className={`mt-4 rounded-xl border p-4 ${style.quoteBg}`}
                >
                  <p className="text-base font-bold leading-relaxed text-white sm:text-lg">
                    &ldquo;{item.roast}&rdquo;
                  </p>
                </div>

                <p className="mt-3.5 rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 py-2.5 text-xs font-medium text-zinc-300">
                  <span className="font-bold text-zinc-100">Verified Finding: </span>
                  {item.finding}
                </p>

                <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                  {item.explanation}
                </p>
              </div>

              <div className="mt-4 flex items-start gap-2.5 border-t border-zinc-800 pt-3.5 text-sm text-emerald-200">
                <Wrench className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{item.improvement}</span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
