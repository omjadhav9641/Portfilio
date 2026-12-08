"use client";

import { ArrowUp } from "lucide-react";
import type { ProfileContent } from "@/lib/content";
import { Brand } from "./Brand";

export function Footer({ profile }: { profile: ProfileContent }) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="theme-surface border-t border-border bg-surface/70 pt-6 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:py-8">
      <div className="mx-auto flex w-full max-w-[1100px] flex-wrap items-center justify-between gap-4 px-5 md:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <Brand profile={profile} />
          <span className="font-mono text-xs text-muted">
            · {profile.location} · Built with Next.js
          </span>
        </div>

        <button
          type="button"
          onClick={scrollToTop}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] border border-border bg-surface px-4 font-mono text-xs text-muted shadow-xs transition duration-150 hover:border-border-hover hover:text-accent-ink active:scale-[0.98]"
        >
          <span>Back to top</span>
          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </footer>
  );
}
