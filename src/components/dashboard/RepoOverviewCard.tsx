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
  return "text-crimson-400";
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
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (scorecard.overallScore / 100) * circumference;

  return (
    <section className="grid gap-5 lg:grid-cols-3">
      {/* A. Repository Overview */}
      <div className="rounded-2xl border border-zinc-800 bg-surface-card p-6 sm:p-7 lg:col-span-2">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="break-all text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                {metadata.fullName}
              </h1>
              {metadata.isArchived && (
                <span className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-300">
                  <Archive className="h-3.5 w-3.5" />
                  Archived
                </span>
              )}
              {metadata.isFork && (
                <span className="rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-xs font-semibold text-zinc-200">
                  Fork
                </span>
              )}
            </div>
            <p className="mt-2.5 text-base leading-relaxed text-zinc-300">
              {metadata.description || "No repository description provided."}
            </p>
          </div>

          <a
            href={metadata.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-ember-500/50 bg-ember-500/15 px-4 py-2.5 text-sm font-semibold text-ember-200 shadow-sm shadow-ember-500/10 transition-all hover:border-ember-400 hover:bg-ember-500/25 hover:text-white"
          >
            <span>Open on GitHub</span>
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
          <div className="rounded-xl border border-amber-500/25 bg-amber-500/[0.06] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-amber-300">
              <Star className="h-4 w-4 text-amber-400" />
              <span>Stars</span>
            </div>
            <p className="mt-1.5 text-2xl font-bold text-white">
              {metadata.stars.toLocaleString()}
            </p>
          </div>

          <div className="rounded-xl border border-violet-500/25 bg-violet-500/[0.06] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-violet-300">
              <GitFork className="h-4 w-4 text-violet-400" />
              <span>Forks</span>
            </div>
            <p className="mt-1.5 text-2xl font-bold text-white">
              {metadata.forks.toLocaleString()}
            </p>
          </div>

          <div className="rounded-xl border border-ember-500/25 bg-ember-500/[0.06] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ember-300">
              <AlertCircle className="h-4 w-4 text-ember-400" />
              <span>Open Issues</span>
            </div>
            <p className="mt-1.5 text-2xl font-bold text-white">
              {metadata.openIssues.toLocaleString()}
            </p>
          </div>

          <div className="rounded-xl border border-sky-500/25 bg-sky-500/[0.06] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-sky-300">
              <Eye className="h-4 w-4 text-sky-400" />
              <span>Watchers</span>
            </div>
            <p className="mt-1.5 text-2xl font-bold text-white">
              {metadata.watchers !== null
                ? metadata.watchers.toLocaleString()
                : "N/A"}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm text-zinc-300">
          <span className="inline-flex items-center gap-2">
            <Code2 className="h-4 w-4 text-ember-400" />
            <span className="font-medium">
              {metadata.language || "No primary language detected"}
            </span>
          </span>
          <span className="inline-flex items-center gap-2">
            <Scale className="h-4 w-4 text-emerald-400" />
            <span>{metadata.license?.name || "No license"}</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <Calendar className="h-4 w-4 text-violet-400" />
            <span>Created {metadata.createdAt.slice(0, 10)}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="text-zinc-400">Branch:</span>
            <span className="rounded-md border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-xs font-semibold text-zinc-100">
              {metadata.defaultBranch}
            </span>
          </span>
        </div>

        {metadata.topics.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {metadata.topics.slice(0, 10).map((topic) => (
              <span
                key={topic}
                className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-200"
              >
                #{topic}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* B. Overall Score */}
      <div className="flex flex-col items-center justify-between rounded-2xl border border-zinc-800 bg-gradient-to-b from-surface-card to-surface-elevated p-6 text-center sm:p-7">
        <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
          Repository Health Score
        </p>

        <div className="relative my-4 flex items-center justify-center">
          <svg className="h-40 w-40 -rotate-90" viewBox="0 0 132 132">
            <circle
              cx="66"
              cy="66"
              r={radius}
              fill="none"
              stroke="#272730"
              strokeWidth="11"
            />
            <circle
              cx="66"
              cy="66"
              r={radius}
              fill="none"
              stroke={strokeColorHex(scorecard.overallScore)}
              strokeWidth="11"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className="transition-all duration-700 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              className={`text-5xl font-extrabold tracking-tight ${scoreColorClass(
                scorecard.overallScore
              )}`}
            >
              {scorecard.overallScore}
            </span>
            <span className="text-xs font-medium text-zinc-400">out of 100</span>
          </div>
        </div>

        <div>
          <p className="text-lg font-bold text-white">{scorecard.label}</p>
          <p className="mt-2 text-xs leading-relaxed text-zinc-400">
            {scorecard.methodologyNote}
          </p>
        </div>
      </div>
    </section>
  );
}
