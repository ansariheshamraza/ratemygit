import Link from "next/link";
import { Flame } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-zinc-800/80 bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-zinc-500 sm:flex-row sm:px-6">
        <div className="flex items-center gap-2 text-zinc-400">
          <Flame className="h-3.5 w-3.5 text-ember-500" />
          <span className="font-medium text-zinc-300">RoastMyRepo</span>
          <span>— Your code deserves honesty, not compliments.</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <span>Read-only GitHub API analysis</span>
          <span aria-hidden="true">·</span>
          <span>No code executed</span>
          <span aria-hidden="true">·</span>
          <Link href="/" className="text-zinc-400 hover:text-zinc-200 transition-colors">
            Roast a Repo
          </Link>
        </div>
      </div>
    </footer>
  );
}
