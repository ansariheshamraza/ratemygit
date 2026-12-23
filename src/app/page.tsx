import { Check, ShieldCheck, Zap, Code2, Share2, Sparkles } from "lucide-react";
import { RepoInputForm } from "@/components/landing/RepoInputForm";
import { ExampleReportPreview } from "@/components/landing/ExampleReportPreview";

const TRUST_SIGNALS = [
  "Free repository analysis",
  "No GitHub login required for public repositories",
  "No installation required",
  "Honest technical feedback",
];

const CAPABILITIES = [
  {
    icon: Code2,
    title: "Real GitHub API Inspection",
    description:
      "Audits repository metadata, README quality, directory structure, commit recency, releases, tests, and CI workflows directly via official GitHub APIs.",
  },
  {
    icon: ShieldCheck,
    title: "Evidence-Only Roasts",
    description:
      "Every sarcastic line is backed by a verified finding, a plain-English explanation, and a concrete fix. Zero invented files or hallucinated metrics.",
  },
  {
    icon: Zap,
    title: "Transparent 100-Point Scorecard",
    description:
      "Weighted across 6 documented categories. Unavailable data is disclosed and excluded rather than penalized — and stars never count as code quality.",
  },
  {
    icon: Share2,
    title: "Instagram-Ready Report Cards",
    description:
      "Export crisp PNG cards in Story (1080×1920), Square (1080×1080), and Landscape (1200×630) formats with optional QR code and one-tap captions.",
  },
];

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-grid-subtle opacity-60" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] hero-glow" />

      <section className="relative mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20 md:pt-24">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-surface-card/90 px-3.5 py-1 text-xs font-medium text-zinc-300">
            <span className="h-1.5 w-1.5 rounded-full bg-ember-500" />
            <span>Your code deserves honesty, not compliments.</span>
          </div>

          <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl md:leading-[1.08]">
            Your GitHub repo called.{" "}
            <span className="bg-gradient-to-r from-ember-400 via-ember-500 to-crimson-500 bg-clip-text text-transparent">
              It wants an apology.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            Drop your repository URL. We&apos;ll inspect your project, expose its
            weaknesses and give you a brutally honest developer report.
          </p>
        </div>

        <div className="mt-9">
          <RepoInputForm />
        </div>

        <ul className="mx-auto mt-7 flex max-w-3xl flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-xs text-zinc-400 sm:text-sm">
          {TRUST_SIGNALS.map((signal) => (
            <li key={signal} className="flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-ember-400 shrink-0" />
              <span>{signal}</span>
            </li>
          ))}
        </ul>

        <div className="mt-14 sm:mt-16">
          <ExampleReportPreview />
        </div>
      </section>

      <section className="relative border-t border-zinc-800/80 bg-surface-card/40 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Built for laughs. Engineered for real codebases.
            </h2>
            <p className="mt-2 text-sm text-zinc-400 sm:text-base">
              Fun enough to share on your story, rigorous enough to improve your
              next pull request.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <div
                  key={cap.title}
                  className="rounded-2xl border border-zinc-800/90 bg-surface-card p-5 transition-colors hover:border-zinc-700"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-900 border border-zinc-800 text-ember-400">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-zinc-100">
                    {cap.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                    {cap.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-violet-500/25 bg-gradient-to-r from-violet-500/10 via-surface-card to-surface-card p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-500/15 text-violet-300">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-white">
                    Next Module: Rate My GitHub Profile
                  </h3>
                  <span className="rounded bg-violet-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-violet-300">
                    Coming Soon
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                  Bio &amp; profile README audit, pinned repo presentation, and
                  GitHub discoverability checklist — architected as a separate
                  module for our next release.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
