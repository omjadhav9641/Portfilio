"use client";

import { Moon, Sun } from "lucide-react";
import { usePortfolioUI } from "@/lib/portfolio-ui";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggleTheme } = usePortfolioUI();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-pressed={isDark}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`relative inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[12px] border border-border bg-surface text-text shadow-xs transition duration-150 hover:border-border-hover hover:text-accent-ink active:scale-[0.98] ${className}`}
    >
      <Sun
        className={`h-[18px] w-[18px] transition-all duration-200 ${
          isDark
            ? "scale-0 rotate-90 opacity-0"
            : "scale-100 rotate-0 opacity-100"
        }`}
        aria-hidden="true"
      />
      <Moon
        className={`absolute h-[18px] w-[18px] transition-all duration-200 ${
          isDark
            ? "scale-100 rotate-0 opacity-100"
            : "scale-0 -rotate-90 opacity-0"
        }`}
        aria-hidden="true"
      />
    </button>
  );
}
