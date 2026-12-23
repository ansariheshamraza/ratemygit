"use client";

import { useState } from "react";
import { Github, Instagram, Linkedin, Sparkles, ExternalLink } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

const SOCIAL_LINKS = [
  {
    name: "GitHub",
    handle: "@ansariheshamraza",
    href: "https://github.com/ansariheshamraza",
    icon: Github,
    style:
      "border-zinc-700 bg-zinc-900 text-white hover:border-zinc-500 hover:bg-zinc-800",
  },
  {
    name: "LinkedIn",
    handle: "in/ansariheshamraza",
    href: "https://www.linkedin.com/in/ansariheshamraza",
    icon: Linkedin,
    style:
      "border-sky-500/40 bg-sky-500/10 text-sky-300 hover:border-sky-400 hover:bg-sky-500/20 hover:text-white",
  },
  {
    name: "Instagram",
    handle: "@ansariheshamraza",
    href: "https://www.instagram.com/ansariheshamraza",
    icon: Instagram,
    style:
      "border-pink-500/40 bg-pink-500/10 text-pink-300 hover:border-pink-400 hover:bg-pink-500/20 hover:text-white",
  },
];

export function DeveloperProfileSection() {
  const [avatarSrc, setAvatarSrc] = useState("/assets/developer-avatar.jpg");

  return (
    <section
      id="developer"
      className="relative border-t border-zinc-800/80 bg-surface py-16 sm:py-20"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="rounded-3xl border border-zinc-800 bg-gradient-to-br from-surface-card via-surface-card to-violet-500/[0.06] p-6 shadow-2xl shadow-black/50 sm:p-8">
          <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:items-start sm:text-left">
            <div className="relative shrink-0">
              <div className="h-28 w-28 rounded-full bg-gradient-to-tr from-ember-500 via-crimson-500 to-violet-500 p-[3px] shadow-lg shadow-ember-500/20 sm:h-32 sm:w-32">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={avatarSrc}
                  alt="Hesham Raza Ansari — Creator of RoastMyRepo"
                  onError={() => setAvatarSrc("/assets/developer-avatar.svg")}
                  className="h-full w-full rounded-full bg-surface object-cover"
                />
              </div>
              <span
                title="Open Source Creator"
                className="absolute -bottom-1 -right-1 inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-surface-card bg-ember-500 text-white shadow"
              >
                <Sparkles className="h-4 w-4" />
              </span>
            </div>

            <div className="flex-1 min-w-0">
              <div className="inline-flex items-center gap-2 rounded-full border border-ember-500/30 bg-ember-500/10 px-3 py-1 text-xs font-semibold text-ember-300">
                <span>Built &amp; Maintained By</span>
              </div>

              <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Hesham Raza Ansari
              </h2>

              <p className="mt-1 text-sm font-medium text-violet-300">
                Full-Stack Developer · AI Builder · Open-Source Creator
              </p>

              <p className="mt-3 text-sm leading-relaxed text-zinc-300 sm:text-base">
                I build fast, practical web products, interactive browser
                experiences, and open-source developer tools from Mumbai, India.
                RoastMyRepo started with a simple idea: give developers honest,
                evidence-based feedback on their repositories that&apos;s fun to
                share and genuinely useful to act on.
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                {SOCIAL_LINKS.map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackEvent("social_profile_clicked", {
                          platform: social.name.toLowerCase(),
                        })
                      }
                      className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all ${social.style}`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{social.name}</span>
                      <ExternalLink className="h-3.5 w-3.5 opacity-70" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
