import Link from "next/link";
import { Flame } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-zinc-800/80 bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-zinc-400 sm:flex-row sm:px-6">
        <div className="flex flex-wrap items-center justify-center gap-2 text-zinc-300">
          <Flame className="h-4 w-4 text-ember-500" />
          <span className="font-bold text-white">RoastMyRepo</span>
          <span className="text-zinc-500">·</span>
          <span>
            Open-source project by{" "}
            <a
              href="https://github.com/ansariheshamraza"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-ember-300 hover:text-ember-200 transition-colors"
            >
              Hesham Raza Ansari
            </a>
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 text-xs sm:text-sm">
          <span>Read-only GitHub API</span>
          <span aria-hidden="true">·</span>
          <Link href="/#developer" className="text-zinc-300 hover:text-white transition-colors">
            About Developer
          </Link>
          <span aria-hidden="true">·</span>
          <a
            href="https://github.com/ansariheshamraza/roastmyrepo"
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-300 hover:text-emerald-200 transition-colors"
          >
            GitHub Repo
          </a>
        </div>
      </div>
    </footer>
  );
}
