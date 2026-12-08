"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type {
  ProfileContent,
  ProjectContent,
  SkillCategoryContent,
} from "@/lib/content";
import { usePortfolioUI } from "@/lib/portfolio-ui";
import { useToast } from "./Toast";

const COMMAND_CHIPS = [
  "help",
  "about",
  "skills",
  "projects",
  "education",
  "contact",
  "resume",
  "theme",
] as const;

interface TerminalEntry {
  id: number;
  command: string;
  lines: string[];
}

interface HeroTerminalProps {
  profile: ProfileContent;
  skills: SkillCategoryContent[];
  projects: ProjectContent[];
}

export function HeroTerminal({
  profile,
  skills,
  projects,
}: HeroTerminalProps) {
  const { theme, toggleTheme } = usePortfolioUI();
  const { showToast } = useToast();
  const [input, setInput] = useState("");
  const [entries, setEntries] = useState<TerminalEntry[]>(() => [
    {
      id: 1,
      command: "whoami",
      lines: [
        `${profile.name} — ${profile.title}`,
        `Location: ${profile.location}`,
        "Tap a command chip or type 'help' to explore.",
      ],
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [entries]);

  const runCommand = (rawCmd: string) => {
    const cmd = rawCmd.trim().toLowerCase();
    if (!cmd) return;

    if (cmd === "clear") {
      setEntries([]);
      return;
    }

    let lines: string[] = [];

    switch (cmd) {
      case "help":
        lines = [
          "Available commands:",
          "  about · skills · projects · education",
          "  contact · resume · theme · clear",
        ];
        break;
      case "about":
        lines = [
          `${profile.name} (${profile.location})`,
          profile.campusRoleTitle
            ? `${profile.campusRoleTitle} · ${profile.campusRolePeriod}`
            : profile.title,
        ];
        break;
      case "skills":
        lines = skills
          .slice(0, 5)
          .map((cat) => `${cat.category}: ${cat.items.slice(0, 4).join(", ")}`);
        break;
      case "projects":
        lines = projects.map(
          (p, i) =>
            `${i + 1}. ${p.title} (${p.tech.slice(0, 3).join(", ")})`
        );
        break;
      case "education":
        lines = profile.education.map(
          (e) => `${e.degree} — ${e.score || e.period}`
        );
        break;
      case "contact":
        lines = [
          profile.email ? `Email: ${profile.email}` : "Email: pending",
          profile.github ? `GitHub: ${profile.github}` : "",
          profile.linkedin ? `LinkedIn: ${profile.linkedin}` : "",
        ].filter(Boolean);
        break;
      case "resume":
        if (profile.resumeUrl) {
          window.open(profile.resumeUrl, "_blank", "noopener,noreferrer");
          lines = ["Opening resume PDF in a new tab..."];
        } else {
          showToast(
            "Resume PDF not uploaded yet (upload via /keystatic or public/resume.pdf).",
            "info"
          );
          lines = ["Resume PDF pending (upload via /keystatic)."];
        }
        break;
      case "theme": {
        const nextTheme = theme === "dark" ? "light" : "dark";
        toggleTheme();
        lines = [`Switched theme to ${nextTheme}.`];
        break;
      }
      default:
        lines = [
          `Command not found: '${cmd}'.`,
          "Try 'help', 'projects', 'skills', or tap a command chip above.",
        ];
        break;
    }

    setEntries((prev) => [
      ...prev.slice(-6),
      { id: Date.now() + Math.random(), command: cmd, lines },
    ]);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim()) return;
    runCommand(input);
    setInput("");
  };

  return (
    <div className="card-surface overflow-hidden">
      {/* Terminal header */}
      <div className="flex items-center justify-between border-b border-border bg-surface-2 px-4 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
        </div>
        <span className="rounded-[8px] border border-border bg-surface px-2.5 py-0.5 font-mono text-[11px] font-medium text-text">
          guest@portfolio:~
        </span>
        <span className="font-mono text-[11px] text-subtle">zsh</span>
      </div>

      {/* Clickable command chips */}
      <div
        className="flex flex-wrap gap-2 border-b border-border bg-surface-2/60 px-3.5 py-2.5"
        aria-label="Quick terminal commands"
      >
        {COMMAND_CHIPS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => runCommand(cmd)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] border border-border bg-surface px-3 font-mono text-xs text-muted transition duration-150 hover:border-accent/40 hover:text-accent-ink active:scale-[0.97] md:min-h-[36px] md:min-w-0 md:px-2.5 md:text-[11px]"
          >
            {cmd}
          </button>
        ))}
      </div>

      {/* Fixed-height internal scroll output */}
      <div
        ref={scrollRef}
        onClick={() => inputRef.current?.focus()}
        className="h-[190px] overflow-y-auto overscroll-contain bg-surface p-4 font-mono text-[12px] leading-[1.6] text-muted md:h-[235px] md:text-[13px]"
      >
        {entries.length === 0 ? (
          <p className="text-subtle">Terminal cleared. Type &apos;help&apos; or tap a chip.</p>
        ) : (
          <div className="space-y-3">
            {entries.map((entry, idx) => {
              const isLatest = idx === entries.length - 1;
              return (
                <div
                  key={entry.id}
                  className={isLatest ? "terminal-line-enter" : undefined}
                >
                  <p className="break-words text-text">
                    <span className="text-accent-ink">guest@portfolio:~$</span>{" "}
                    {entry.command}
                  </p>
                  {entry.lines.slice(0, 6).map((line, i) => (
                    <p key={i} className="break-words pl-2 text-muted">
                      {line}
                    </p>
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Desktop typed command input */}
      <form
        onSubmit={handleSubmit}
        className="hidden items-center gap-2 border-t border-border bg-surface-2 px-4 py-2.5 font-mono text-xs md:flex"
      >
        <label htmlFor="hero-terminal-input" className="shrink-0 text-accent-ink">
          guest@portfolio:~$
        </label>
        <input
          id="hero-terminal-input"
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="type a command (e.g. help)"
          aria-label="Terminal command input"
          className="w-full bg-transparent text-xs text-text placeholder:text-subtle focus:outline-none"
        />
      </form>
    </div>
  );
}
