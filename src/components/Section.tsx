"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface SectionProps {
  id: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
}

export function Section({
  id,
  eyebrow,
  title,
  subtitle,
  children,
  className = "",
}: SectionProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const navConnection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    if (prefersReduced || navConnection?.saveData) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      id={id}
      aria-labelledby={`${id}-heading`}
      className={`scroll-mt-8 py-16 md:scroll-mt-24 md:py-28 ${className}`}
    >
      <div className="mx-auto w-full max-w-[1100px] px-5 md:px-8">
        {/* Subtle hairline section divider with mono label */}
        <div className="mb-8 flex items-center gap-3 md:mb-10" aria-hidden="true">
          <span className="h-px flex-1 bg-border" />
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-subtle">
            {eyebrow}
          </span>
          <span className="h-px w-8 bg-border" />
        </div>

        <div className={`reveal ${visible ? "is-visible" : ""}`}>
          <header className="mb-8 md:mb-12">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-accent-ink">
              {eyebrow}
            </p>
            <h2
              id={`${id}-heading`}
              className="mt-2 break-words text-2xl font-semibold tracking-[-0.02em] text-text sm:text-3xl"
            >
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-2 max-w-[65ch] text-base text-muted">
                {subtitle}
              </p>
            ) : null}
            <div
              className="mt-4 h-[2px] w-10 rounded-full bg-accent"
              aria-hidden="true"
            />
          </header>

          {children}
        </div>
      </div>
    </section>
  );
}
