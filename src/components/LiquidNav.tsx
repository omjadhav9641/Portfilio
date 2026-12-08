"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
  type PointerEvent,
} from "react";
import {
  Award,
  Briefcase,
  Code2,
  Command,
  Download,
  FolderGit2,
  Home,
  Mail,
  User,
} from "lucide-react";
import type { ProfileContent } from "@/lib/content";
import { usePortfolioUI } from "@/lib/portfolio-ui";
import { Brand } from "./Brand";
import { ThemeToggle } from "./ThemeToggle";
import { useToast } from "./Toast";

interface NavItem {
  id: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const DESKTOP_ITEMS: NavItem[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "about", label: "About", icon: User },
  { id: "skills", label: "Skills", icon: Code2 },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "certifications", label: "Certificates", icon: Award },
  { id: "contact", label: "Contact", icon: Mail },
];

const MOBILE_ITEMS: NavItem[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "skills", label: "Skills", icon: Code2 },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "contact", label: "Contact", icon: Mail },
];

const SCROLL_ORDER = [
  "home",
  "about",
  "skills",
  "projects",
  "experience",
  "certifications",
  "contact",
] as const;

function mapToMobileSection(sectionId: string): string {
  switch (sectionId) {
    case "about":
      return "home";
    case "certifications":
    case "education":
      return "experience";
    default:
      return MOBILE_ITEMS.some((item) => item.id === sectionId)
        ? sectionId
        : "home";
  }
}

interface LensTrackProps {
  items: NavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  variant: "desktop" | "mobile";
}

function LensTrack({ items, activeId, onSelect, variant }: LensTrackProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [lens, setLens] = useState({
    left: 0,
    width: 0,
    trackWidth: 0,
    ready: false,
  });
  const [pressed, setPressed] = useState(false);
  const dragStateRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    currentId: string;
  }>({ active: false, moved: false, startX: 0, currentId: activeId });

  const measure = useCallback(() => {
    const track = trackRef.current;
    const activeEl = itemRefs.current[activeId];
    if (!track || !activeEl) return;

    const pad = 2;
    const rawLeft = activeEl.offsetLeft - pad;
    const clampedLeft = Math.max(4, rawLeft);
    const maxW = Math.max(0, track.offsetWidth - clampedLeft - 4);
    const desiredW = activeEl.offsetWidth + pad * 2;

    setLens({
      left: clampedLeft,
      width: Math.min(desiredW, maxW),
      trackWidth: track.offsetWidth,
      ready: true,
    });
  }, [activeId]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const ro = new ResizeObserver(() => measure());
    ro.observe(track);
    window.addEventListener("resize", measure);

    let cancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) measure();
      });
    }

    return () => {
      cancelled = true;
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  const findNearestItem = (clientX: number): string => {
    let closestId = activeId;
    let bestDist = Number.POSITIVE_INFINITY;
    for (const item of items) {
      const el = itemRefs.current[item.id];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const dist = Math.abs(clientX - center);
      if (dist < bestDist) {
        bestDist = dist;
        closestId = item.id;
      }
    }
    return closestId;
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    setPressed(true);
    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      currentId: activeId,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state.active) return;
    if (Math.abs(e.clientX - state.startX) > 10) {
      state.moved = true;
      const nearest = findNearestItem(e.clientX);
      if (nearest !== state.currentId) {
        state.currentId = nearest;
        onSelect(nearest);
      }
    }
  };

  const handlePointerEnd = () => {
    setPressed(false);
    if (dragStateRef.current.active && dragStateRef.current.moved) {
      const target = document.getElementById(dragStateRef.current.currentId);
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      }
    }
    dragStateRef.current.active = false;
    dragStateRef.current.moved = false;
  };

  const isMobile = variant === "mobile";

  return (
    <div
      ref={trackRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      className="glass relative flex w-full items-center rounded-full p-1 select-none"
    >
      {/* Base interactive items row */}
      <div
        className={`relative z-10 flex w-full items-center ${
          isMobile ? "justify-between" : "gap-0.5"
        }`}
      >
        {items.map((item) => {
          const isActive = activeId === item.id;
          const Icon = item.icon;
          return (
            <a
              key={item.id}
              ref={(el) => {
                itemRefs.current[item.id] = el;
              }}
              href={`#${item.id}`}
              aria-current={isActive ? "location" : undefined}
              onClick={() => onSelect(item.id)}
              className={`relative flex min-h-[44px] items-center justify-center rounded-full transition-colors duration-150 ${
                isMobile
                  ? "flex-1 flex-col gap-0.5 px-1.5 py-1.5"
                  : "gap-1 px-2 py-2 lg:px-3.5"
              } ${
                isActive
                  ? "text-transparent"
                  : "text-muted hover:text-text active:scale-[0.97]"
              }`}
            >
              {isMobile ? (
                <>
                  <Icon
                    className="h-[18px] w-[18px] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="text-[10px] font-medium leading-none tracking-tight">
                    {item.label}
                  </span>
                </>
              ) : (
                <span className="text-[11px] font-medium leading-none lg:text-[13px]">
                  {item.label}
                </span>
              )}
            </a>
          );
        })}
      </div>

      {/* Magnified Liquid Glass lens with duplicate aria-hidden item row */}
      <div
        aria-hidden="true"
        className="liquid-lens top-1 bottom-1 left-0 z-20"
        style={{
          width: `${lens.width}px`,
          transform: `translateX(${lens.left}px)`,
          opacity: lens.ready ? 1 : 0,
        }}
      >
        <div
          className="liquid-lens-inner flex h-full items-center"
          style={{
            width: `${lens.width}px`,
            transform: `scale(${pressed ? 1.03 : 1.08})`,
          }}
        >
          <div
            className={`flex shrink-0 items-center ${
              isMobile ? "justify-between" : "gap-0.5"
            }`}
            style={{
              width: `${lens.trackWidth}px`,
              transform: `translateX(-${lens.left}px)`,
            }}
          >
            {items.map((item) => {
              const isActive = activeId === item.id;
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  className={`flex min-h-[44px] items-center justify-center rounded-full ${
                    isMobile
                      ? "flex-1 flex-col gap-0.5 px-1.5 py-1.5"
                      : "gap-1 px-2 py-2 lg:px-3.5"
                  } ${isActive ? "text-accent-ink" : "text-transparent"}`}
                >
                  {isMobile ? (
                    <>
                      <Icon className="h-[18px] w-[18px] shrink-0" />
                      <span className="text-[10px] font-semibold leading-none tracking-tight">
                        {item.label}
                      </span>
                    </>
                  ) : (
                    <span className="text-[11px] font-semibold leading-none lg:text-[13px]">
                      {item.label}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export function LiquidNav({ profile }: { profile: ProfileContent }) {
  const { showToast } = useToast();
  const { setCommandPaletteOpen } = usePortfolioUI();
  const [activeId, setActiveId] = useState<string>("home");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0);

      if (y < 80) {
        setActiveId("home");
        return;
      }

      if (
        docHeight > 0 &&
        window.innerHeight + y >= document.documentElement.scrollHeight - 28
      ) {
        setActiveId("contact");
        return;
      }

      const offset = 180;
      let current = "home";
      for (const id of SCROLL_ORDER) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= offset) {
          current = id;
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleMissingResume = () => {
    showToast(
      "Resume PDF not uploaded yet (upload via /keystatic or public/resume.pdf).",
      "info"
    );
  };

  return (
    <>
      {/* Thin top scroll-progress bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-accent transition-transform duration-75"
        style={{ transform: `scaleX(${progress})` }}
      />

      {/* Desktop top bar: Brand left, floating Liquid Glass pill center, Ctrl K + ThemeToggle + Resume right */}
      <header className="pointer-events-none fixed inset-x-0 top-4 z-40 hidden px-3 md:block lg:px-8">
        <div className="mx-auto flex max-w-[1100px] items-center justify-between gap-2">
          <div className="pointer-events-auto shrink-0">
            <Brand profile={profile} />
          </div>

          <nav aria-label="Primary navigation" className="pointer-events-auto">
            <LensTrack
              items={DESKTOP_ITEMS}
              activeId={activeId}
              onSelect={setActiveId}
              variant="desktop"
            />
          </nav>

          <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 lg:gap-2">
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              aria-label="Open command palette (Ctrl+K)"
              title="Command palette (Ctrl+K)"
              className="hidden min-h-[44px] items-center gap-1.5 rounded-[12px] border border-border bg-surface px-3 font-mono text-xs text-muted shadow-xs transition duration-150 hover:border-border-hover hover:text-text active:scale-[0.98] lg:inline-flex"
            >
              <Command className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ctrl K</span>
            </button>

            <ThemeToggle />

            {profile.resumeUrl ? (
              <a
                href={profile.resumeUrl}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] bg-btn-primary px-2.5 text-xs font-medium text-btn-primary-fg shadow-sm transition duration-150 hover:brightness-110 active:scale-[0.98] lg:px-3.5 lg:text-sm"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Resume</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={handleMissingResume}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] bg-btn-primary px-2.5 text-xs font-medium text-btn-primary-fg shadow-sm transition duration-150 hover:brightness-110 active:scale-[0.98] lg:px-3.5 lg:text-sm"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Resume</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile minimal top bar: Brand left, ThemeToggle + Resume icon right */}
      <header className="flex items-center justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))] md:hidden">
        <Brand profile={profile} />

        <div className="flex items-center gap-2">
          <ThemeToggle />

          {profile.resumeUrl ? (
            <a
              href={profile.resumeUrl}
              download
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Download Resume"
              title="Download Resume"
              className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] bg-btn-primary text-btn-primary-fg shadow-sm transition duration-150 active:scale-[0.98]"
            >
              <Download className="h-[18px] w-[18px]" aria-hidden="true" />
            </a>
          ) : (
            <button
              type="button"
              onClick={handleMissingResume}
              aria-label="Download Resume"
              title="Download Resume"
              className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] bg-btn-primary text-btn-primary-fg shadow-sm transition duration-150 active:scale-[0.98]"
            >
              <Download className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
          )}
        </div>
      </header>

      {/* Mobile floating Liquid Glass bottom tab bar (5 items, 92% width, max 420px) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed left-1/2 z-40 w-[92%] max-w-[420px] -translate-x-1/2 md:hidden"
        style={{ bottom: "max(12px, env(safe-area-inset-bottom))" }}
      >
        <LensTrack
          items={MOBILE_ITEMS}
          activeId={mapToMobileSection(activeId)}
          onSelect={setActiveId}
          variant="mobile"
        />
      </nav>
    </>
  );
}
