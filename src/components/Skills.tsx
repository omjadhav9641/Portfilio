"use client";

import type { ProjectContent, SkillCategoryContent } from "@/lib/content";
import { usePortfolioUI } from "@/lib/portfolio-ui";
import { Section } from "./Section";

interface SkillsProps {
  skills: SkillCategoryContent[];
  projects: ProjectContent[];
}

export function Skills({ skills, projects }: SkillsProps) {
  const { skillFilter, selectSkillFilter } = usePortfolioUI();
  const populatedCategories = skills.filter((cat) => cat.items.length > 0);

  const countMatchingProjects = (skill: string): number => {
    const needle = skill.toLowerCase();
    return projects.filter((p) =>
      p.tech.some(
        (t) =>
          t.toLowerCase().includes(needle) || needle.includes(t.toLowerCase())
      )
    ).length;
  };

  return (
    <Section
      id="skills"
      eyebrow="02 / SKILLS"
      title="Technical Skills"
      subtitle="Click any skill to filter matching projects below."
    >
      {populatedCategories.length === 0 ? (
        <div className="card-surface p-6 text-base text-muted">
          No skills added yet. Add skill categories in Keystatic.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {populatedCategories.map((category) => (
            <div
              key={category.id}
              className="card-surface card-surface-hover min-w-0 p-5 sm:p-6"
            >
              <h3 className="font-mono text-xs font-medium uppercase tracking-[0.12em] text-subtle">
                {category.category}
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {category.items.map((skill) => {
                  const matchCount = countMatchingProjects(skill);
                  const isActive =
                    skillFilter?.toLowerCase() === skill.toLowerCase();

                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => selectSkillFilter(skill)}
                      aria-pressed={isActive}
                      className={`inline-flex min-h-[36px] max-w-full items-center gap-1.5 break-words rounded-[10px] border px-3 py-1.5 font-mono text-xs transition duration-150 active:scale-[0.97] ${
                        isActive
                          ? "border-accent bg-accent-soft text-accent-ink"
                          : "border-border bg-surface-2 text-muted hover:border-border-hover hover:text-accent-ink"
                      }`}
                    >
                      <span>{skill}</span>
                      {matchCount > 0 ? (
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none ${
                            isActive
                              ? "bg-accent/20 text-accent-ink"
                              : "bg-bg-2 text-subtle"
                          }`}
                        >
                          {matchCount}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </Section>
  );
}
