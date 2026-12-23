"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, AlertCircle, GitBranch } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

const SAMPLE_REPOS = [
  "vercel/next.js",
  "facebook/react",
  "tailwindlabs/tailwindcss",
];

export function RepoInputForm({ initialValue = "" }: { initialValue?: string }) {
  const router = useRouter();
  const [input, setInput] = useState(initialValue);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function submitRepo(raw: string) {
    const trimmed = raw.trim();
    if (!trimmed) {
      setError("Paste a public GitHub URL or enter username/repository.");
      return;
    }
    setError(null);
    setSubmitting(true);
    trackEvent("roast_submitted", { repo_input: trimmed });
    router.push(`/roast?repo=${encodeURIComponent(trimmed)}`);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    submitRepo(input);
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form
        onSubmit={handleSubmit}
        className="group relative flex flex-col gap-2.5 sm:flex-row sm:items-center sm:rounded-2xl sm:border sm:border-zinc-700/90 sm:bg-surface-card sm:p-2 sm:shadow-2xl sm:shadow-black/60 sm:focus-within:border-ember-500 transition-colors"
      >
        <div className="relative flex flex-1 items-center">
          <GitBranch className="pointer-events-none absolute left-4 h-5 w-5 text-ember-400" />
          <input
            type="text"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              if (error) setError(null);
            }}
            placeholder="https://github.com/username/repository"
            aria-label="GitHub repository URL"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            className="w-full rounded-xl border border-zinc-700 bg-surface-card py-4 pl-12 pr-4 text-base text-white placeholder:text-zinc-400 focus:border-ember-500 focus:outline-none sm:border-0 sm:bg-transparent sm:py-3.5"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-ember-500 to-crimson-600 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-ember-600/25 transition-all hover:brightness-110 active:scale-[0.99] disabled:opacity-60 sm:py-3.5 sm:text-base sm:shrink-0"
        >
          <span>{submitting ? "Starting..." : "Roast My Repo 🔥"}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      {error && (
        <div
          role="alert"
          className="mt-3 flex items-center gap-2 rounded-xl border border-crimson-500/40 bg-crimson-500/15 px-4 py-3 text-sm text-red-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-crimson-400" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm text-zinc-400">
        <span>Try an example:</span>
        {SAMPLE_REPOS.map((repo) => (
          <button
            key={repo}
            type="button"
            onClick={() => submitRepo(repo)}
            className="rounded-lg border border-zinc-700/90 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-ember-500/60 hover:bg-zinc-800 hover:text-white"
          >
            {repo}
          </button>
        ))}
      </div>
    </div>
  );
}
