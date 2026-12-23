import {
  ExternalLink,
  GitFork,
  Star,
  AlertCircle,
  Scale,
  Calendar,
  Code2,
  Eye,
  Archive,
} from "lucide-react";
import type { RepositoryAnalysisResult, RepositoryScorecard } from "@/types/analysis";

interface RepoOverviewCardProps {
  analysis: RepositoryAnalysisResult;
  scorecard: RepositoryScorecard;
}

function scoreColorClass(score: number): string {
  if (score >= 90) return "text-emerald-400";
  if (score >= 75) return "text-lime-400";
  if (score >= 60) return "text-amber-400";
  if (score >= 40) return "text-ember-400";
  return "text-crimson-500";
}

function strokeColorHex(score: number): string {
  if (score >= 90) return "#34d399";
  if (score >= 75) return "#a3e635";
  if (score >= 60) return "#fbbf24";
  if (score >= 40) return "#fb923c";
  return "#ef4444";
}

export function RepoOverviewCard({
  analysis,
  scorecard,
}: RepoOverviewCardProps) {
  const { metadata } = analysis;
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (scorecard.overallScore / 100) * circumference;

  return (
    <section className="grid gap-5 lg:grid-cols-3">
      {/* A. Repository Overview */}
      <div className="rounded-2xl border border-zinc-800/90 bg-surface-card p-6 lg:col-span-2">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate font-mono text-xl font-bold text-white sm:text-2xl">
                {metadata.fullName}
              </h1>
              {metadata.isArchived && (
                <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                  <Archive className="h-3 w-3" />
                  Archived
                </span>
              )}
              {metadata.isFork && (
                <span className="rounded-md border border-zinc-700 bg-zinc-800 px-2 py-0.5 text-[11px] font-medium text-zinc-300">
                  Fork
                </span>
              )}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              {metadata.description || "No repository description provided."}
            </p>
          </div>

          <a
            href={metadata.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-800"
          >
            <span>Open on GitHub</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-zinc-800/80 bg-surface-elevated/60 p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
              <Star className="h-3.5 w-3.5 text-amber-400" />
              <span>Stars</span>
            </div>
            <p className="mt-1 font-mono text-base font-semibold text-zinc-100">
              {metadata.stars.toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-800/80 bg-surface-elevated/60 p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
              <GitFork className="h-3.5 w-3.5 text-violet-400" />
              <span>Forks</span>
            </div>
            <p className="mt-1 font-mono text-base font-semibold text-zinc-100">
              {metadata.forks.toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-800/80 bg-surface-elevated/60 p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
              <AlertCircle className="h-3.5 w-3.5 text-ember-400" />
              <span>Open Issues</span>
            </div>
            <p className="mt-1 font-mono text-base font-semibold text-zinc-100">
              {metadata.openIssues.toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-800/80 bg-surface-elevated/60 p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
              <Eye className="h-3.5 w-3.5 text-zinc-400" />
              <span>Watchers</span>
            </div>
            <p className="mt-1 font-mono text-base font-semibold text-zinc-100">
              {metadata.watchers !== null
                ? metadata.watchers.toLocaleString()
                : "N/A"}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-400">
          <span className="inline-flex items-center gap-1.5">
            <Code2 className="h-3.5 w-3.5 text-zinc-500" />
            <span>{metadata.language || "No primary language detected"}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Scale className="h-3.5 w-3.5 text-zinc-500" />
            <span>{metadata.license?.name || "No license"}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-zinc-500" />
            <span>Created {metadata.createdAt.slice(0, 10)}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span>Default branch:</span>
            <code className="rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-zinc-300">
              {metadata.defaultBranch}
            </code>
          </span>
        </div>

        {metadata.topics.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {metadata.topics.slice(0, 10).map((topic) => (
              <span
                key={topic}
                className="rounded-full border border-zinc-800 bg-zinc-900/80 px-2.5 py-0.5 text-[11px] text-zinc-300"
              >
                #{topic}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* B. Overall Score */}
      <div className="flex flex-col items-center justify-between rounded-2xl border border-zinc-800/90 bg-gradient-to-b from-surface-card to-surface-elevated/60 p-6 text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Repository Health Score
        </p>

        <div className="relative my-4 flex items-center justify-center">
          <svg className="h-36 w-36 -rotate-90" viewBox="0 0 128 128">
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="#27272a"
              strokeWidth="10"
            />
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke={strokeColorHex(scorecard.overallScore)}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className="transition-all duration-700 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              className={`text-4xl font-bold tracking-tight ${scoreColorClass(
                scorecard.overallScore
              )}`}
            >
              {scorecard.overallScore}
            </span>
            <span className="text-xs text-zinc-500">out of 100</span>
          </div>
        </div>

        <div>
          <p className="text-base font-semibold text-white">
            {scorecard.label}
          </p>
          <p className="mt-2 text-[11px] leading-relaxed text-zinc-500">
            {scorecard.methodologyNote}
          </p>
        </div>
      </div>
    </section>
  );
}
