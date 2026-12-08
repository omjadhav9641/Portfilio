"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import {
  Award,
  Briefcase,
  Code2,
  Copy,
  Download,
  FolderGit2,
  GraduationCap,
  Home,
  Mail,
  Moon,
  Search,
  Sun,
  User,
  X,
} from "lucide-react";
import type { ProfileContent, ProjectContent } from "@/lib/content";
import { usePortfolioUI } from "@/lib/portfolio-ui";
import { GitHubIcon, LinkedInIcon } from "./Icons";
import { useToast } from "./Toast";

interface CommandItem {
  id: string;
  label: string;
  group: "Sections" | "Projects" | "Actions";
  keywords: string;
  icon: ComponentType<{ className?: string }>;
  onRun: () => void;
}

function fuzzyMatch(query: string, target: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const hay = target.toLowerCase();
  if (hay.includes(q)) return true;
  let qi = 0;
  for (let i = 0; i < hay.length && qi < q.length; i++) {
    if (hay[i] === q[qi]) qi++;
  }
  return qi === q.length;
}

interface CommandPaletteProps {
  profile: ProfileContent;
  projects: ProjectContent[];
}

export function CommandPalette({ profile, projects }: CommandPaletteProps) {
  const {
    theme,
    toggleTheme,
    openProject,
    commandPaletteOpen,
    setCommandPaletteOpen,
  } = usePortfolioUI();
  const { showToast } = useToast();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const closePalette = useCallback(() => {
    setCommandPaletteOpen(false);
    setQuery("");
    setActiveIndex(0);
  }, [setCommandPaletteOpen]);

  const commands = useMemo<CommandItem[]>(() => {
    const goTo = (id: string) => {
      closePalette();
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
        });
      });
    };

    const base: CommandItem[] = [
      {
        id: "nav-home",
        label: "Jump to Home",
        group: "Sections",
        keywords: "home top hero",
        icon: Home,
        onRun: () => goTo("home"),
      },
      {
        id: "nav-about",
        label: "Jump to About",
        group: "Sections",
        keywords: "about bio ambassador",
        icon: User,
        onRun: () => goTo("about"),
      },
      {
        id: "nav-skills",
        label: "Jump to Skills",
        group: "Sections",
        keywords: "skills tech stack languages",
        icon: Code2,
        onRun: () => goTo("skills"),
      },
      {
        id: "nav-projects",
        label: "Jump to Projects",
        group: "Sections",
        keywords: "projects portfolio work",
        icon: FolderGit2,
        onRun: () => goTo("projects"),
      },
      {
        id: "nav-experience",
        label: "Jump to Experience",
        group: "Sections",
        keywords: "experience internship edunet",
        icon: Briefcase,
        onRun: () => goTo("experience"),
      },
      {
        id: "nav-certifications",
        label: "Jump to Achievements & Certificates",
        group: "Sections",
        keywords: "certificates achievements awards",
        icon: Award,
        onRun: () => goTo("certifications"),
      },
      {
        id: "nav-education",
        label: "Jump to Education",
        group: "Sections",
        keywords: "education college cgpa",
        icon: GraduationCap,
        onRun: () => goTo("education"),
      },
      {
        id: "nav-contact",
        label: "Jump to Contact",
        group: "Sections",
        keywords: "contact email message",
        icon: Mail,
        onRun: () => goTo("contact"),
      },
    ];

    for (const proj of projects) {
      base.push({
        id: `proj-${proj.id}`,
        label: `Open Project: ${proj.title}`,
        group: "Projects",
        keywords: `${proj.title} ${proj.tech.join(" ")} ${proj.categories.join(" ")}`,
        icon: FolderGit2,
        onRun: () => {
          closePalette();
          requestAnimationFrame(() => {
            requestAnimationFrame(() => openProject(proj.id));
          });
        },
      });
    }

    base.push({
      id: "act-theme",
      label:
        theme === "dark" ? "Switch to Light Theme" : "Switch to Dark Theme",
      group: "Actions",
      keywords: "theme dark light mode toggle",
      icon: theme === "dark" ? Sun : Moon,
      onRun: () => {
        toggleTheme();
        closePalette();
      },
    });

    base.push({
      id: "act-resume",
      label: "Open / Download Resume",
      group: "Actions",
      keywords: "resume cv pdf download",
      icon: Download,
      onRun: () => {
        closePalette();
        if (profile.resumeUrl) {
          window.open(profile.resumeUrl, "_blank", "noopener,noreferrer");
        } else {
          showToast(
            "Resume PDF not uploaded yet (upload via /keystatic or public/resume.pdf).",
            "info"
          );
        }
      },
    });

    if (profile.email) {
      base.push({
        id: "act-copy-email",
        label: `Copy Email (${profile.email})`,
        group: "Actions",
        keywords: `copy email ${profile.email}`,
        icon: Copy,
        onRun: async () => {
          closePalette();
          try {
            await navigator.clipboard.writeText(profile.email);
            showToast("Email copied to clipboard", "success");
          } catch {
            showToast("Unable to copy email automatically", "error");
          }
        },
      });
    }

    if (profile.github) {
      base.push({
        id: "act-github",
        label: "Open GitHub Profile",
        group: "Actions",
        keywords: "github code repositories",
        icon: GitHubIcon,
        onRun: () => {
          closePalette();
          window.open(profile.github, "_blank", "noopener,noreferrer");
        },
      });
    }

    if (profile.linkedin) {
      base.push({
        id: "act-linkedin",
        label: "Open LinkedIn Profile",
        group: "Actions",
        keywords: "linkedin profile connect",
        icon: LinkedInIcon,
        onRun: () => {
          closePalette();
          window.open(profile.linkedin, "_blank", "noopener,noreferrer");
        },
      });
    }

    return base;
  }, [
    closePalette,
    openProject,
    profile.email,
    profile.github,
    profile.linkedin,
    profile.resumeUrl,
    projects,
    showToast,
    theme,
    toggleTheme,
  ]);

  const filtered = useMemo(
    () =>
      commands.filter((item) =>
        fuzzyMatch(query, `${item.label} ${item.keywords}`)
      ),
    [commands, query]
  );

  const clampedIndex =
    filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : 0;

  useEffect(() => {
    if (!commandPaletteOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => inputRef.current?.focus());

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closePalette();
      }
    };

    window.addEventListener("keydown", handleEsc);
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleEsc);
    };
  }, [closePalette, commandPaletteOpen]);

  const handleDialogKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length ? (prev + 1) % filtered.length : 0
      );
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
      );
      return;
    }

    if (
      e.key === "Enter" &&
      document.activeElement !== closeBtnRef.current
    ) {
      const selected = filtered[clampedIndex];
      if (selected) {
        e.preventDefault();
        e.stopPropagation();
        selected.onRun();
      }
      return;
    }

    if (e.key === "Tab" && dialogRef.current) {
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'input, button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  if (!commandPaletteOpen || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 p-0 backdrop-blur-[2px] md:items-start md:p-4 md:pt-24"
      onClick={(e) => {
        if (e.target === e.currentTarget) closePalette();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onKeyDown={handleDialogKeyDown}
        className="modal-enter glass flex max-h-[90svh] w-full max-w-xl flex-col overflow-hidden rounded-t-[20px] md:rounded-[20px]"
      >
        <div className="flex justify-center pt-2.5 md:hidden" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-current/20" />
        </div>

        <div className="flex items-center gap-3 border-b border-border bg-surface/90 px-4 py-3">
          <Search
            className="h-4 w-4 shrink-0 text-muted"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            autoFocus
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Type a command or search..."
            aria-label="Search commands"
            className="h-10 w-full bg-transparent text-base text-text placeholder:text-subtle focus:outline-none sm:text-sm"
          />
          <button
            ref={closeBtnRef}
            type="button"
            onClick={closePalette}
            aria-label="Close command palette"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border border-border bg-surface text-muted transition hover:text-text active:scale-[0.98]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div
          role="listbox"
          aria-label="Commands"
          className="max-h-[56svh] overflow-y-auto overscroll-contain bg-surface/95 p-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        >
          {filtered.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted">
              No matching commands found.
            </p>
          ) : (
            <ul className="space-y-1">
              {filtered.map((item, idx) => {
                const Icon = item.icon;
                const isSelected = idx === clampedIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={item.onRun}
                      className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-[12px] px-3.5 py-2 text-left text-sm transition-colors duration-100 ${
                        isSelected
                          ? "bg-accent-soft text-accent-ink"
                          : "text-text hover:bg-surface-2"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="truncate font-medium">
                          {item.label}
                        </span>
                      </span>
                      <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-subtle">
                        {item.group}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
