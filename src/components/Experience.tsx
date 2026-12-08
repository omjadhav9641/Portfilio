"use client";

import { useEffect, useRef, useState } from "react";
import { Briefcase, MapPin } from "lucide-react";
import type { ExperienceContent } from "@/lib/content";
import { Section } from "./Section";
import { Badge } from "./Badge";

export function Experience({
  experience,
}: {
  experience: ExperienceContent[];
}) {
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const [lineProgress, setLineProgress] = useState(0);
  const [reachedIndices, setReachedIndices] = useState<boolean[]>([]);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const updateTimeline = () => {
      if (prefersReduced) {
        setLineProgress(1);
        setReachedIndices(experience.map(() => true));
        return;
      }

      const container = timelineRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const viewportTrigger = window.innerHeight * 0.72;
      const rawProgress =
        rect.height > 0 ? (viewportTrigger - rect.top) / rect.height : 1;
      setLineProgress(Math.min(1, Math.max(0, rawProgress)));

      setReachedIndices(
        experience.map((_, idx) => {
          const el = itemRefs.current[idx];
          if (!el) return false;
          return el.getBoundingClientRect().top <= viewportTrigger;
        })
      );
    };

    updateTimeline();
    window.addEventListener("scroll", updateTimeline, { passive: true });
    window.addEventListener("resize", updateTimeline);
    return () => {
      window.removeEventListener("scroll", updateTimeline);
      window.removeEventListener("resize", updateTimeline);
    };
  }, [experience]);

  return (
    <Section
      id="experience"
      eyebrow="04 / EXPERIENCE"
      title="Experience & Leadership"
      subtitle="Software engineering internships and campus leadership roles."
    >
      {experience.length === 0 ? (
        <div className="card-surface p-6 text-base text-muted">
          No experience entries published yet.
        </div>
      ) : (
        <div ref={timelineRef} className="relative space-y-6 pl-6 sm:pl-8">
          {/* Background vertical timeline track */}
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-[7px] w-px bg-border sm:left-[9px]"
          />

          {/* Scroll-drawn accent connecting line */}
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-[7px] w-[2px] origin-top rounded-full bg-accent transition-transform duration-100 sm:left-[8.5px]"
            style={{ transform: `scaleY(${lineProgress})` }}
          />

          {experience.map((item, idx) => {
            const isReached = reachedIndices[idx] ?? false;

            return (
              <article
                key={item.id}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                className="relative"
              >
                {/* Node dot lights up in accent when reached */}
                <span
                  aria-hidden="true"
                  className={`absolute top-6 -left-6 h-3 w-3 rounded-full border-2 border-bg transition-colors duration-200 sm:-left-8 sm:h-3.5 sm:w-3.5 ${
                    isReached
                      ? "bg-accent ring-4 ring-accent-soft"
                      : "bg-border-hover"
                  }`}
                />

                <div className="card-surface card-surface-hover min-w-0 p-5 sm:p-6">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-wider text-subtle">
                        <span className="inline-flex items-center gap-1.5">
                          <Briefcase
                            className="h-3.5 w-3.5 text-accent-ink"
                            aria-hidden="true"
                          />
                          <span>{item.type}</span>
                        </span>
                        {item.location ? (
                          <span className="inline-flex items-center gap-1 text-muted normal-case tracking-normal">
                            ·
                            <MapPin
                              className="h-3 w-3 text-accent-ink"
                              aria-hidden="true"
                            />
                            {item.location}
                          </span>
                        ) : null}
                      </div>
                      <h3 className="mt-1.5 break-words text-lg font-semibold tracking-[-0.02em] text-text sm:text-xl">
                        {item.role}
                        {item.organization && item.organization !== item.role ? (
                          <>
                            {" "}
                            <span className="font-normal text-muted">·</span>{" "}
                            <span className="text-accent-ink">
                              {item.organization}
                            </span>
                          </>
                        ) : null}
                      </h3>
                    </div>

                    {item.period ? (
                      <Badge variant="pill" className="self-start">
                        {item.period}
                      </Badge>
                    ) : null}
                  </div>

                  {item.summary ? (
                    <p className="mt-3 max-w-[65ch] break-words text-base leading-[1.7] text-muted">
                      {item.summary}
                    </p>
                  ) : null}

                  {item.highlights.length > 0 ? (
                    <ul className="mt-3 space-y-2 text-base text-muted">
                      {item.highlights.map((point) => (
                        <li key={point} className="flex items-start gap-2.5">
                          <span
                            className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                            aria-hidden="true"
                          />
                          <span className="break-words">{point}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  {item.tech.length > 0 ? (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {item.tech.map((t) => (
                        <Badge key={t}>{t}</Badge>
                      ))}
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </Section>
  );
}
