"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flame, Github, Lock } from "lucide-react";

export function Navbar() {
  const pathname = usePathname();
  const isRoastActive = pathname === "/" || pathname.startsWith("/roast");

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-surface/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-zinc-100 transition-opacity hover:opacity-90"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-ember-500 to-crimson-600 shadow-sm shadow-ember-500/20">
            <Flame className="h-4 w-4 text-white" />
          </span>
          <span className="text-base font-semibold tracking-tight">
            RoastMyRepo
          </span>
        </Link>

        <nav
          aria-label="Product modules"
          className="flex items-center gap-1.5 sm:gap-2"
        >
          <Link
            href="/"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
              isRoastActive
                ? "bg-zinc-800/90 text-white border border-zinc-700/80"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <span>Roast My Repo</span>
            <span className="h-1.5 w-1.5 rounded-full bg-ember-500" aria-hidden="true" />
          </Link>

          <span
            title="Rate My GitHub Profile is planned for a future release"
            className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-lg border border-zinc-800/80 bg-zinc-900/60 px-2.5 py-1.5 text-xs font-medium text-zinc-500 sm:px-3 sm:text-sm"
            aria-disabled="true"
          >
            <Lock className="h-3 w-3 text-zinc-600 hidden sm:inline" />
            <span>Rate My Profile</span>
            <span className="rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-violet-300">
              Soon
            </span>
          </span>
        </nav>

        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden items-center gap-1.5 rounded-lg border border-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-900 hover:text-white md:inline-flex"
        >
          <Github className="h-3.5 w-3.5" />
          <span>Open Source</span>
        </a>
      </div>
    </header>
  );
}
