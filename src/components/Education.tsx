import { GraduationCap } from "lucide-react";
import type { EducationEntry } from "@/lib/content";
import { Section } from "./Section";
import { Badge } from "./Badge";

export function Education({ education }: { education: EducationEntry[] }) {
  const [primary, ...secondary] = education;

  return (
    <Section
      id="education"
      eyebrow="06 / EDUCATION"
      title="Education"
      subtitle="Academic record across university engineering and secondary schooling."
    >
      {education.length === 0 ? (
        <div className="card-surface p-6 text-base text-muted">
          No education records added yet.
        </div>
      ) : (
        <div className="space-y-4">
          {primary ? (
            <article className="card-surface card-surface-hover p-6 sm:p-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border border-border bg-surface-2 text-accent-ink">
                    <GraduationCap className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="break-words text-lg font-semibold tracking-[-0.02em] text-text sm:text-xl">
                      {primary.degree}
                    </h3>
                    <p className="mt-1 break-words text-base font-medium text-muted">
                      {primary.institution}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  {primary.period ? (
                    <Badge variant="pill">{primary.period}</Badge>
                  ) : null}
                  {primary.score ? (
                    <Badge variant="accent">{primary.score}</Badge>
                  ) : null}
                </div>
              </div>
            </article>
          ) : null}

          {secondary.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {secondary.map((edu) => (
                <article
                  key={edu.id}
                  className="card-surface card-surface-hover flex flex-col justify-between p-5"
                >
                  <div>
                    <h3 className="break-words text-base font-semibold text-text">
                      {edu.degree}
                    </h3>
                    <p className="mt-1 break-words text-sm text-muted">
                      {edu.institution}
                    </p>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {edu.period ? (
                      <Badge variant="pill">{edu.period}</Badge>
                    ) : null}
                    {edu.score ? <Badge>{edu.score}</Badge> : null}
                  </div>
                </article>
              ))}
            </div>
          ) : null}
        </div>
      )}
    </Section>
  );
}
