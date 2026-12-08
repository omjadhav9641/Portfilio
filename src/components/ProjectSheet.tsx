"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import type { ProjectContent } from "@/lib/content";
import { Badge } from "./Badge";
import { GitHubIcon } from "./Icons";
import { ProjectCover } from "./ProjectCover";

interface ProjectSheetProps {
  project: ProjectContent | null;
  hasPrev: boolean;
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
}

export function ProjectSheet({
  project,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  onClose,
}: ProjectSheetProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const galleryRef = useRef<HTMLDivElement | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  const primaryImage = project?.images[0] ?? "";
  const imageLoaded = Boolean(primaryImage && loadedSrc === primaryImage);

  useEffect(() => {
    if (!project) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => closeButtonRef.current?.focus());

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (
        e.key === "ArrowLeft" &&
        galleryRef.current &&
        project.images.length > 1
      ) {
        galleryRef.current.scrollBy({
          left: -galleryRef.current.clientWidth,
          behavior: "smooth",
        });
        return;
      }
      if (
        e.key === "ArrowRight" &&
        galleryRef.current &&
        project.images.length > 1
      ) {
        galleryRef.current.scrollBy({
          left: galleryRef.current.clientWidth,
          behavior: "smooth",
        });
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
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

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [project, onClose]);

  if (!project || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 p-0 backdrop-blur-[2px] md:items-center md:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-sheet-title"
        className="modal-enter glass flex max-h-[90svh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[20px] md:rounded-[20px]"
      >
        <div className="flex justify-center pt-2.5 md:hidden" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-current/20" />
        </div>

        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-border bg-surface/90 px-5 py-3.5 md:px-6 md:py-4">
          <div className="min-w-0">
            {project.period ? (
              <p className="font-mono text-xs uppercase tracking-wider text-accent-ink">
                {project.period}
              </p>
            ) : null}
            <h3
              id="project-sheet-title"
              className="mt-1 break-words text-xl font-semibold tracking-[-0.02em] text-text"
            >
              {project.title}
            </h3>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border border-border bg-surface text-muted transition-colors duration-150 hover:border-border-hover hover:text-text active:scale-[0.98]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="relative z-10 flex-1 space-y-6 overflow-y-auto overscroll-contain bg-surface/95 p-5 md:p-6">
          {project.images.length > 1 ? (
            <div
              ref={galleryRef}
              tabIndex={0}
              className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 focus:outline-none"
              aria-label={`${project.title} screenshots`}
            >
              {project.images.map((src, i) => (
                <div
                  key={src}
                  className="relative aspect-[16/10] w-full shrink-0 snap-center overflow-hidden rounded-[12px] border border-border bg-surface-2"
                >
                  <Image
                    src={src}
                    alt={`${project.title} screenshot ${i + 1}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 672px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          ) : primaryImage ? (
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[12px] border border-border bg-surface-2">
              {!imageLoaded ? (
                <div
                  aria-hidden="true"
                  className="skeleton-shimmer absolute inset-0"
                />
              ) : null}
              <Image
                src={primaryImage}
                alt={`${project.title} preview`}
                fill
                sizes="(max-width: 768px) 100vw, 672px"
                onLoad={() => setLoadedSrc(primaryImage)}
                className={`object-cover transition-opacity duration-200 ${
                  imageLoaded ? "opacity-100" : "opacity-0"
                }`}
              />
            </div>
          ) : (
            <ProjectCover project={project} />
          )}

          {project.summary ? (
            <div>
              <h4 className="font-mono text-xs uppercase tracking-wider text-subtle">
                Summary
              </h4>
              <p className="mt-2 break-words text-base leading-[1.7] text-text">
                {project.summary}
              </p>
            </div>
          ) : null}

          {project.features.length > 0 ? (
            <div>
              <h4 className="font-mono text-xs uppercase tracking-wider text-subtle">
                Key Features
              </h4>
              <ul className="mt-2.5 space-y-2 text-base text-muted">
                {project.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <span
                      className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                      aria-hidden="true"
                    />
                    <span className="break-words">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {project.role ? (
            <div>
              <h4 className="font-mono text-xs uppercase tracking-wider text-subtle">
                Role &amp; Contribution
              </h4>
              <p className="mt-2 break-words text-base leading-[1.7] text-muted">
                {project.role}
              </p>
            </div>
          ) : null}

          {project.tech.length > 0 ? (
            <div>
              <h4 className="font-mono text-xs uppercase tracking-wider text-subtle">
                Tech Stack
              </h4>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {project.tech.map((t) => (
                  <Badge key={t}>{t}</Badge>
                ))}
              </div>
            </div>
          ) : null}

          {project.github || project.live ? (
            <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:flex-wrap sm:items-center">
              {project.github ? (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[12px] border border-border-hover bg-surface px-4 text-sm font-medium text-text transition duration-150 hover:border-accent/40 hover:text-accent-ink active:scale-[0.98] sm:w-auto"
                >
                  <GitHubIcon className="h-4 w-4" aria-hidden="true" />
                  <span>View on GitHub</span>
                </a>
              ) : null}

              {project.live ? (
                <a
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[12px] bg-btn-primary px-4 text-sm font-medium text-btn-primary-fg transition duration-150 hover:brightness-110 active:scale-[0.98] sm:w-auto"
                >
                  <span>Open Live App</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border bg-surface/95 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-6">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={onPrev}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] border border-border bg-surface px-3.5 text-sm font-medium text-text transition duration-150 hover:border-border-hover hover:text-accent-ink active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>Prev Project</span>
          </button>

          <button
            type="button"
            disabled={!hasNext}
            onClick={onNext}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] border border-border bg-surface px-3.5 text-sm font-medium text-text transition duration-150 hover:border-border-hover hover:text-accent-ink active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>Next Project</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
