"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from "react";
import { ArrowRight, Download, FolderGit2 } from "lucide-react";
import type {
  ProfileContent,
  ProjectContent,
  SkillCategoryContent,
  StatContent,
} from "@/lib/content";
import { GitHubIcon, LinkedInIcon } from "./Icons";
import { HeroTerminal } from "./HeroTerminal";
import { Stats } from "./Stats";
import { useToast } from "./Toast";

interface HeroProps {
  profile: ProfileContent;
  skills: SkillCategoryContent[];
  projects: ProjectContent[];
  stats: StatContent[];
}

export function Hero({ profile, skills, projects, stats }: HeroProps) {
  const { showToast } = useToast();
  const sectionRef = useRef<HTMLElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [magnetic, setMagnetic] = useState({ x: 0, y: 0 });

  const phrases =
    profile.rolePhrases.length > 0
      ? profile.rolePhrases
      : ["Full Stack Developer", "Builder of AI-powered software", "Systems enthusiast"];

  // Role rotator (3s interval, pauses on hover/focus, static under reduced motion)
  useEffect(() => {
    if (phrases.length <= 1 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const id = setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % phrases.length);
    }, 3000);
    return () => clearInterval(id);
  }, [paused, phrases.length]);

  const handleMissingResume = () => {
    showToast(
      "Resume PDF not uploaded yet (upload via /keystatic or public/resume.pdf).",
      "info"
    );
  };

  // Cursor-following hero ambient glow (fine pointer only)
  const handleHeroMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
      !glowRef.current ||
      !sectionRef.current
    ) {
      return;
    }
    const rect = sectionRef.current.getBoundingClientRect();
    glowRef.current.style.setProperty("--hx", `${e.clientX - rect.left}px`);
    glowRef.current.style.setProperty("--hy", `${e.clientY - rect.top}px`);
    glowRef.current.style.opacity = "1";
  };

  const handleHeroMouseLeave = () => {
    if (glowRef.current) {
      glowRef.current.style.opacity = "0";
    }
  };

  // Magnetic primary button (max 6px pull, fine pointer only)
  const handleButtonMouseMove = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    setMagnetic({
      x: Math.max(-6, Math.min(6, dx * 6)),
      y: Math.max(-6, Math.min(6, dy * 6)),
    });
  };

  const resetMagnetic = () => setMagnetic({ x: 0, y: 0 });

  const nameParts = profile.name.trim().split(/\s+/);
  const lastWord = nameParts.length > 1 ? nameParts.pop() : "";
  const leadingName = nameParts.join(" ");

  return (
    <section
      ref={sectionRef}
      id="home"
      aria-label="Introduction"
      onMouseMove={handleHeroMouseMove}
      onMouseLeave={handleHeroMouseLeave}
      className="relative scroll-mt-24 pt-6 pb-14 sm:pt-10 md:pt-28 md:pb-20"
    >
      {/* Cursor-following soft ambient glow (fine pointer only) */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden opacity-0 transition-opacity duration-300 md:block"
        style={{
          background:
            "radial-gradient(520px circle at var(--hx, 50%) var(--hy, 35%), var(--accent-soft), transparent 65%)",
        }}
      />

      <div className="relative mx-auto grid w-full max-w-[1100px] grid-cols-1 items-center gap-8 px-5 md:px-8 lg:grid-cols-12 lg:gap-12">
        {/* Left column */}
        <div className="min-w-0 lg:col-span-7">
          {profile.availabilityLabel ? (
            <div
              className="hero-stagger glass inline-flex max-w-full items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-text"
              style={{ "--stagger": 0 } as CSSProperties}
            >
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75 motion-reduce:hidden" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span className="break-words">{profile.availabilityLabel}</span>
            </div>
          ) : null}

          <h1
            className="hero-stagger mt-4 break-words font-semibold tracking-[-0.02em] text-text leading-[1.06]"
            style={
              {
                "--stagger": 1,
                fontSize: "clamp(2.5rem, 7vw, 4.5rem)",
              } as CSSProperties
            }
          >
            {leadingName ? `${leadingName} ` : null}
            <span className="text-accent-ink">{lastWord || profile.name}</span>
          </h1>

          {/* Title + rotating phrase */}
          <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            className="hero-stagger mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-base font-medium text-muted sm:text-xl"
            style={{ "--stagger": 2 } as CSSProperties}
          >
            <span>{profile.title}</span>
            <span className="text-subtle" aria-hidden="true">
              ·
            </span>
            <span
              aria-live="polite"
              className="font-mono text-sm text-accent-ink transition-opacity duration-300 sm:text-base"
            >
              {phrases[phraseIndex]}
            </span>
          </div>

          {profile.intro ? (
            <p
              className="hero-stagger mt-3.5 max-w-[65ch] break-words text-base leading-[1.7] text-muted sm:text-[17px]"
              style={{ "--stagger": 3 } as CSSProperties}
            >
              {profile.intro}
            </p>
          ) : null}

          {/* Buttons: View Projects (primary magnetic), Download Resume (secondary), Contact Me (ghost) */}
          <div
            className="hero-stagger mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
            style={{ "--stagger": 4 } as CSSProperties}
          >
            <a
              href="#projects"
              onMouseMove={handleButtonMouseMove}
              onMouseLeave={resetMagnetic}
              style={{
                transform: `translate(${magnetic.x}px, ${magnetic.y}px)`,
              }}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[12px] bg-btn-primary px-5 text-sm font-medium text-btn-primary-fg shadow-sm transition duration-150 hover:brightness-110 active:scale-[0.98] sm:w-auto"
            >
              <FolderGit2 className="h-4 w-4" aria-hidden="true" />
              <span>View Projects</span>
            </a>

            {profile.resumeUrl ? (
              <a
                href={profile.resumeUrl}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[12px] border border-border-hover bg-surface px-5 text-sm font-medium text-text shadow-xs transition duration-150 hover:border-accent/40 hover:text-accent-ink active:scale-[0.98] sm:w-auto"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download Resume</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={handleMissingResume}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[12px] border border-border-hover bg-surface px-5 text-sm font-medium text-text shadow-xs transition duration-150 hover:border-accent/40 hover:text-accent-ink active:scale-[0.98] sm:w-auto"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download Resume</span>
              </button>
            )}

            <a
              href="#contact"
              className="group inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-[12px] border border-border bg-surface/60 px-4 text-sm font-medium text-muted transition duration-150 hover:text-accent-ink active:scale-[0.98] sm:w-auto sm:border-transparent sm:bg-transparent sm:px-3"
            >
              <span>Contact Me</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>
          </div>

          {profile.github || profile.linkedin ? (
            <div
              className="hero-stagger mt-5 flex items-center gap-3"
              style={{ "--stagger": 5 } as CSSProperties}
            >
              {profile.github ? (
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub profile"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] border border-border bg-surface text-muted shadow-xs transition duration-150 hover:border-border-hover hover:text-accent-ink active:scale-[0.98]"
                >
                  <GitHubIcon className="h-5 w-5" aria-hidden="true" />
                </a>
              ) : null}

              {profile.linkedin ? (
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn profile"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] border border-border bg-surface text-muted shadow-xs transition duration-150 hover:border-border-hover hover:text-accent-ink active:scale-[0.98]"
                >
                  <LinkedInIcon className="h-5 w-5" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Right column: interactive HeroTerminal */}
        <div
          className="hero-stagger min-w-0 lg:col-span-5"
          style={{ "--stagger": 3 } as CSSProperties}
        >
          <HeroTerminal
            profile={profile}
            skills={skills}
            projects={projects}
          />
        </div>
      </div>

      {/* Real-facts stats strip */}
      <Stats stats={stats} />
    </section>
  );
}
