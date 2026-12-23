import {
  Check,
  ShieldCheck,
  Zap,
  Code2,
  Share2,
  Sparkles,
  Github,
  ExternalLink,
} from "lucide-react";
import { RepoInputForm } from "@/components/landing/RepoInputForm";
import { ExampleReportPreview } from "@/components/landing/ExampleReportPreview";
import { DeveloperProfileSection } from "@/components/landing/DeveloperProfileSection";

const TRUST_SIGNALS = [
  "Free repository analysis",
  "No GitHub login required for public repositories",
  "No installation required",
  "Honest technical feedback",
];

const CAPABILITIES = [
  {
    icon: Code2,
    accent: "text-ember-400 bg-ember-500/15 border-ember-500/30",
    title: "Real GitHub API Inspection",
    description:
      "Audits repository metadata, README quality, directory structure, commit recency, releases, tests, and CI workflows directly via official GitHub APIs.",
  },
  {
    icon: ShieldCheck,
    accent: "text-emerald-400 bg-emerald-500/15 border-emerald-500/30",
    title: "Evidence-Only Roasts",
    description:
      "Every sarcastic line is backed by a verified finding, a plain-English explanation, and a concrete fix. Zero invented files or hallucinated metrics.",
  },
  {
    icon: Zap,
    accent: "text-amber-400 bg-amber-500/15 border-amber-500/30",
    title: "Transparent 100-Point Scorecard",
    description:
      "Weighted across 6 documented categories. Unavailable data is disclosed and excluded rather than penalized — and stars never count as code quality.",
  },
  {
    icon: Share2,
    accent: "text-violet-400 bg-violet-500/15 border-violet-500/30",
    title: "Social-Ready Report Cards",
    description:
      "Export crisp PNG cards in Story (1080×1920), Square (1080×1080), and Landscape (1200×630) formats and share straight to Instagram, LinkedIn, X, or WhatsApp.",
  },
];

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-grid-subtle opacity-60" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[560px] hero-glow" />

      <section className="relative mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pt-18 md:pt-22">
        <div className="mx-auto max-w-3xl text-center">
          {/* Prominent Open-Source GitHub Badge */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <a
              href="https://github.com/ansariheshamraza/roastmyrepo"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-emerald-500/50 bg-emerald-500/15 px-4 py-1.5 text-xs font-semibold text-emerald-200 shadow-sm shadow-emerald-500/15 transition-all hover:border-emerald-400 hover:bg-emerald-500/25 hover:text-white sm:text-sm"
            >
              <Github className="h-4 w-4 text-emerald-300" />
              <span>GitHub Open-Source Project · MIT Licensed</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-80" />
            </a>

            <span className="inline-flex items-center gap-2 rounded-full border border-ember-500/35 bg-ember-500/10 px-3.5 py-1.5 text-xs font-semibold text-ember-300">
              <span className="h-2 w-2 rounded-full bg-ember-400" />
              <span>Your code deserves honesty, not compliments.</span>
            </span>
          </div>

          <h1 className="mt-7 text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl md:leading-[1.08]">
            Your GitHub repo called.{" "}
            <span className="bg-gradient-to-r from-ember-400 via-ember-500 to-crimson-500 bg-clip-text text-transparent">
              It wants an apology.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg">
            Drop your repository URL. We&apos;ll inspect your project, expose its
            weaknesses and give you a brutally honest developer report.
          </p>
        </div>

        <div className="mt-9">
          <RepoInputForm />
        </div>

        <ul className="mx-auto mt-7 flex max-w-3xl flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-sm text-zinc-300">
          {TRUST_SIGNALS.map((signal) => (
            <li key={signal} className="flex items-center gap-2">
              <Check className="h-4 w-4 text-ember-400 shrink-0" />
              <span>{signal}</span>
            </li>
          ))}
        </ul>

        <div className="mt-14 sm:mt-16">
          <ExampleReportPreview />
        </div>
      </section>

      <section className="relative border-t border-zinc-800/80 bg-surface-card/50 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Built for laughs. Engineered for real codebases.
            </h2>
            <p className="mt-2 text-sm text-zinc-300 sm:text-base">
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
                  className="rounded-2xl border border-zinc-800 bg-surface-card p-6 transition-colors hover:border-zinc-600"
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border ${cap.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-white">
                    {cap.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                    {cap.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-violet-500/40 bg-gradient-to-r from-violet-500/15 via-surface-card to-surface-card p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3.5">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300">
                <Sparkles className="h-5 w-5" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-white">
                    Next Module: Rate My GitHub Profile
                  </h3>
                  <span className="rounded-md bg-violet-500/25 border border-violet-400/30 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-violet-200">
                    Coming Soon
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-zinc-300">
                  Bio &amp; profile README audit, pinned repo presentation, and
                  GitHub discoverability checklist — architected as a separate
                  module for our next release.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <DeveloperProfileSection />
    </div>
  );
}
