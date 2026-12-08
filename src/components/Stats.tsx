"use client";

import { useEffect, useRef, useState } from "react";
import type { StatContent } from "@/lib/content";

function formatStatNumber(value: number, decimals: number): string {
  if (decimals > 0) {
    return value.toFixed(decimals);
  }
  return Math.round(value).toLocaleString("en-US");
}

function StatCounter({ stat, active }: { stat: StatContent; active: boolean }) {
  const [display, setDisplay] = useState<number>(stat.value);

  useEffect(() => {
    if (!active) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      return;
    }

    let frameId = 0;
    const duration = 700;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(stat.value * eased);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setDisplay(stat.value);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [active, stat.value]);

  return (
    <span className="font-mono text-2xl font-semibold tracking-tight text-text sm:text-3xl">
      {stat.prefix}
      {formatStatNumber(active ? display : stat.value, stat.decimals)}
      {stat.suffix}
    </span>
  );
}

export function Stats({ stats }: { stats: StatContent[] }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [triggered, setTriggered] = useState(false);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setTriggered(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  if (stats.length === 0) return null;

  return (
    <div
      ref={containerRef}
      aria-label="Key academic and engineering figures"
      className="mx-auto mt-10 w-full max-w-[1100px] px-5 md:mt-14 md:px-8"
    >
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.id}
            className="card-surface flex min-w-0 flex-col justify-between p-4 sm:p-5"
          >
            <StatCounter stat={stat} active={triggered} />
            <div className="mt-2">
              <p className="break-words text-sm font-medium text-text">
                {stat.label}
              </p>
              {stat.detail ? (
                <p className="mt-0.5 break-words font-mono text-[11px] text-subtle">
                  {stat.detail}
                </p>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
