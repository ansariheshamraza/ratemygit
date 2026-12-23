"use client";

import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { ChevronDown, ChevronUp, CheckCircle2, AlertTriangle, XCircle, MinusCircle } from "lucide-react";
import type { RepositoryScorecard } from "@/types/analysis";

function barColor(pct: number): string {
  if (pct >= 80) return "#34d399";
  if (pct >= 60) return "#fb923c";
  return "#ef4444";
}

export function ScoreBreakdownSection({
  scorecard,
}: {
  scorecard: RepositoryScorecard;
}) {
  const [expandedKey, setExpandedKey] = useState<string | null>(
    scorecard.categories[0]?.key ?? null
  );

  const chartData = scorecard.categories.map((cat) => ({
    name: cat.label.replace("Repository ", "").replace(" & Presentation", ""),
    percentage: cat.percentage,
    score: cat.score,
    weight: cat.weight,
  }));

  return (
    <section className="rounded-2xl border border-zinc-800/90 bg-surface-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Category Score Breakdown
          </h2>
          <p className="text-xs text-zinc-400">
            Transparent deterministic rubric — expand any category to inspect
            exact rules and evidence.
          </p>
        </div>
        <span className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 font-mono text-xs text-zinc-300">
          Total: {scorecard.overallScore}/100
        </span>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <div className="h-64 w-full lg:col-span-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
            >
              <XAxis
                type="number"
                domain={[0, 100]}
                tick={{ fill: "#71717a", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                unit="%"
              />
              <YAxis
                type="category"
                dataKey="name"
                width={118}
                tick={{ fill: "#d4d4d8", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: "rgba(255,255,255,0.03)" }}
                contentStyle={{
                  backgroundColor: "#18181c",
                  border: "1px solid #27272a",
                  borderRadius: "10px",
                  fontSize: "12px",
                  color: "#f4f4f5",
                }}
                formatter={(value: number, _name, item) => [
                  `${value}% (${item.payload.score}/${item.payload.weight} pts)`,
                  "Score",
                ]}
              />
              <Bar dataKey="percentage" radius={[0, 6, 6, 0]} barSize={18}>
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={barColor(entry.percentage)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-2.5 lg:col-span-3">
          {scorecard.categories.map((cat) => {
            const isOpen = expandedKey === cat.key;
            return (
              <div
                key={cat.key}
                className="overflow-hidden rounded-xl border border-zinc-800/80 bg-surface-elevated/50"
              >
                <button
                  type="button"
                  onClick={() => setExpandedKey(isOpen ? null : cat.key)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-zinc-900/60"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-zinc-100">
                        {cat.label}
                      </span>
                      <span className="font-mono text-xs text-zinc-300">
                        {cat.score}/{cat.weight}{" "}
                        <span className="text-zinc-500">({cat.percentage}%)</span>
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${cat.percentage}%`,
                          backgroundColor: barColor(cat.percentage),
                        }}
                      />
                    </div>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-zinc-500" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-zinc-500" />
                  )}
                </button>

                {isOpen && (
                  <div className="border-t border-zinc-800/80 px-4 py-3 space-y-2.5">
                    {cat.criteria.map((cr) => (
                      <div
                        key={cr.id}
                        className="flex items-start justify-between gap-3 text-xs"
                      >
                        <div className="flex items-start gap-2">
                          {cr.status === "pass" && (
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          )}
                          {cr.status === "warn" && (
                            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                          )}
                          {cr.status === "fail" && (
                            <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-crimson-500" />
                          )}
                          {cr.status === "unavailable" && (
                            <MinusCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-500" />
                          )}
                          <div>
                            <p className="font-medium text-zinc-200">
                              {cr.label}
                            </p>
                            <p className="text-zinc-400">{cr.reason}</p>
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] text-zinc-400">
                          {cr.status === "unavailable"
                            ? "Excluded"
                            : `${cr.earned}/${cr.max}`}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
