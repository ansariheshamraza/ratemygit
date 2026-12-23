"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, AlertCircle, GitBranch } from "lucide-react";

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
        className="group relative flex flex-col gap-2.5 sm:flex-row sm:items-center sm:rounded-2xl sm:border sm:border-zinc-800 sm:bg-surface-card sm:p-2 sm:shadow-2xl sm:shadow-black/60 sm:focus-within:border-ember-500/60 transition-colors"
      >
        <div className="relative flex flex-1 items-center">
          <GitBranch className="pointer-events-none absolute left-4 h-4 w-4 text-zinc-500" />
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
            className="w-full rounded-xl border border-zinc-800 bg-surface-card py-3.5 pl-11 pr-4 font-mono text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-ember-500/60 focus:outline-none sm:border-0 sm:bg-transparent sm:py-3"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-ember-500 to-crimson-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-ember-600/20 transition-all hover:brightness-110 active:scale-[0.99] disabled:opacity-60 sm:py-3 sm:shrink-0"
        >
          <span>{submitting ? "Starting..." : "Roast My Repo 🔥"}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      {error && (
        <div
          role="alert"
          className="mt-3 flex items-center gap-2 rounded-xl border border-crimson-500/30 bg-crimson-500/10 px-4 py-2.5 text-xs text-red-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-crimson-500" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-zinc-500">
        <span>Try an example:</span>
        {SAMPLE_REPOS.map((repo) => (
          <button
            key={repo}
            type="button"
            onClick={() => submitRepo(repo)}
            className="rounded-md border border-zinc-800/90 bg-zinc-900/70 px-2.5 py-1 font-mono text-[11px] text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-800 hover:text-white"
          >
            {repo}
          </button>
        ))}
      </div>
    </div>
  );
}
