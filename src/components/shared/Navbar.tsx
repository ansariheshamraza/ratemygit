"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flame, Github, Lock } from "lucide-react";

export function Navbar() {
  const pathname = usePathname();
  const isRoastActive = pathname === "/" || pathname.startsWith("/roast");

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/90 bg-surface/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-white transition-opacity hover:opacity-90 shrink-0"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-ember-500 to-crimson-600 shadow-md shadow-ember-500/25">
            <Flame className="h-5 w-5 text-white" />
          </span>
          <span className="text-base font-bold tracking-tight sm:text-lg">
            RoastMyRepo
          </span>
        </Link>

        <nav
          aria-label="Product modules"
          className="flex items-center gap-2 sm:gap-2.5"
        >
          <Link
            href="/"
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all sm:px-4 sm:text-sm ${
              isRoastActive
                ? "border border-ember-500/60 bg-gradient-to-r from-ember-500/20 to-crimson-500/15 text-white shadow-sm shadow-ember-500/15"
                : "border border-zinc-700/80 bg-zinc-900 text-zinc-200 hover:border-zinc-500 hover:text-white"
            }`}
          >
            <span
              className="h-2 w-2 rounded-full bg-ember-400 shadow-sm shadow-ember-400/70"
              aria-hidden="true"
            />
            <span>Roast My Repo</span>
          </Link>

          <button
            type="button"
            disabled
            title="Rate My GitHub Profile is planned for a future release"
            aria-disabled="true"
            className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-xl border border-violet-500/35 bg-violet-500/10 px-3 py-2 text-xs font-semibold text-zinc-200 sm:px-4 sm:text-sm"
          >
            <Lock className="h-3.5 w-3.5 text-violet-400 shrink-0" />
            <span>Rate My Profile</span>
            <span className="rounded-md bg-violet-500/25 border border-violet-400/30 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-violet-200">
              Soon
            </span>
          </button>
        </nav>

        <a
          href="https://github.com/ansariheshamraza/roastmyrepo"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition-colors hover:border-emerald-400 hover:bg-emerald-500/20 hover:text-white md:inline-flex"
        >
          <Github className="h-4 w-4" />
          <span>Open Source</span>
        </a>
      </div>
    </header>
  );
}
