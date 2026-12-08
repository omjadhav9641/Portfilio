"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Eye, FolderGit2, X } from "lucide-react";
import type { ProjectCategory, ProjectContent } from "@/lib/content";
import { handlePointerGlow } from "@/lib/pointerGlow";
import { usePortfolioUI } from "@/lib/portfolio-ui";
import { Section } from "./Section";
import { Badge } from "./Badge";
import { GitHubIcon } from "./Icons";
import { ProjectCover } from "./ProjectCover";
import { ProjectSheet } from "./ProjectSheet";

const CATEGORY_FILTERS: readonly ("All" | ProjectCategory)[] = [
  "All",
  "Full Stack",
  "AI & ML",
  "Systems",
  "DevOps",
];

function ProjectMedia({ project }: { project: ProjectContent }) {
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  if (project.images.length === 0) {
    return <ProjectCover project={project} />;
  }

  return (
    <div className="overflow-hidden rounded-[12px] border border-border bg-surface-2">
      {/* Browser-frame mockup chrome for real screenshots */}
      <div className="flex items-center gap-1.5 border-b border-border bg-bg-2 px-3 py-2">
        <span className="h-2 w-2 rounded-full bg-[#FF5F57]" aria-hidden="true" />
        <span className="h-2 w-2 rounded-full bg-[#FEBC2E]" aria-hidden="true" />
        <span className="h-2 w-2 rounded-full bg-[#28C840]" aria-hidden="true" />
        <span className="ml-2 truncate font-mono text-[10px] text-subtle">
          {project.title}
        </span>
      </div>

      {project.images.length > 1 ? (
        <div
          className="flex snap-x snap-mandatory gap-2 overflow-x-auto"
          aria-label={`${project.title} screenshots`}
        >
          {project.images.map((src, i) => (
            <div
              key={src}
              className="relative aspect-[16/10] w-full shrink-0 snap-center overflow-hidden"
            >
              <Image
                src={src}
                alt={`${project.title} screenshot ${i + 1}`}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 520px"
                className="hover-zoom object-cover transition-transform duration-200 ease-out"
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="relative aspect-[16/10] w-full overflow-hidden">
          {loadedSrc !== project.images[0] ? (
            <div
              aria-hidden="true"
              className="skeleton-shimmer absolute inset-0"
            />
          ) : null}
          <Image
            src={project.images[0]}
            alt={`${project.title} screenshot`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 520px"
            onLoad={() => setLoadedSrc(project.images[0])}
            className={`hover-zoom object-cover transition-transform duration-200 ease-out ${
              loadedSrc === project.images[0] ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>
      )}
    </div>
  );
}

export function Projects({ projects }: { projects: ProjectContent[] }) {
  const { skillFilter, selectSkillFilter, activeProjectSlug, openProject, closeProject } =
    usePortfolioUI();
  const [activeCategory, setActiveCategory] = useState<
    "All" | ProjectCategory
  >("All");
  const [triggerEl, setTriggerEl] = useState<HTMLButtonElement | null>(null);

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesCategory =
        activeCategory === "All" ||
        project.categories.includes(activeCategory);
      if (!matchesCategory) return false;

      if (!skillFilter) return true;
      const needle = skillFilter.toLowerCase();
      return project.tech.some(
        (t) =>
          t.toLowerCase().includes(needle) || needle.includes(t.toLowerCase())
      );
    });
  }, [activeCategory, projects, skillFilter]);

  const activeIndex = useMemo(
    () =>
      activeProjectSlug
        ? projects.findIndex((p) => p.id === activeProjectSlug)
        : -1,
    [activeProjectSlug, projects]
  );

  const selectedProject = activeIndex >= 0 ? projects[activeIndex] : null;

  return (
    <Section
      id="projects"
      eyebrow="03 / PROJECTS"
      title="Selected Projects"
      subtitle="Full-stack platforms, codebase analysis tooling, and systems software built from scratch."
    >
      {/* Category & skill filter controls */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="flex flex-wrap items-center gap-2"
        >
          {CATEGORY_FILTERS.map((cat) => {
            const isSelected = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveCategory(cat)}
                className={`inline-flex min-h-[40px] items-center rounded-full border px-4 font-mono text-xs transition duration-150 active:scale-[0.97] ${
                  isSelected
                    ? "border-accent bg-accent-soft text-accent-ink"
                    : "border-border bg-surface text-muted hover:border-border-hover hover:text-text"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {skillFilter ? (
          <button
            type="button"
            onClick={() => selectSkillFilter(null)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-accent/30 bg-accent-soft px-3.5 font-mono text-xs text-accent-ink transition duration-150 hover:brightness-95 active:scale-[0.97]"
          >
            <span>Filtered by: {skillFilter}</span>
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {filteredProjects.length === 0 ? (
        <div className="card-surface flex flex-col items-start gap-3 p-6 text-base text-muted">
          <p>No projects match the current filter.</p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory("All");
              selectSkillFilter(null);
            }}
            className="inline-flex min-h-[44px] items-center rounded-[12px] border border-border-hover bg-surface-2 px-4 text-sm font-medium text-text hover:text-accent-ink"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {filteredProjects.map((project, index) => {
            const isFeatured =
              index === 0 && activeCategory === "All" && !skillFilter;
            const labelPrefix = `${String(index + 1).padStart(2, "0")}${
              project.period ? ` / ${project.period}` : ""
            }`;
            const hasExternalLinks = Boolean(project.github || project.live);

            return (
              <article
                key={project.id}
                onMouseMove={handlePointerGlow}
                className={`card-surface card-surface-hover spotlight-card group overflow-hidden p-5 transition-all duration-200 sm:p-6 ${
                  isFeatured
                    ? "md:col-span-2 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center"
                    : "flex flex-col"
                }`}
              >
                <div
                  className={`relative z-10 min-w-0 ${
                    isFeatured ? "lg:col-span-6" : ""
                  }`}
                >
                  <ProjectMedia project={project} />
                </div>

                <div
                  className={`relative z-10 flex min-w-0 flex-1 flex-col ${
                    isFeatured ? "lg:col-span-6" : "mt-5"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs uppercase tracking-wider text-accent-ink">
                      {labelPrefix}
                    </span>
                    <FolderGit2
                      className="h-4 w-4 shrink-0 text-subtle"
                      aria-hidden="true"
                    />
                  </div>

                  <h3 className="mt-2 break-words text-xl font-semibold tracking-[-0.02em] text-text sm:text-2xl">
                    {project.title}
                  </h3>

                  {project.summary ? (
                    <p className="mt-2.5 max-w-[65ch] break-words text-base leading-[1.7] text-muted">
                      {project.summary}
                    </p>
                  ) : null}

                  {project.tech.length > 0 ? (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {project.tech.map((t) => (
                        <Badge key={t}>{t}</Badge>
                      ))}
                    </div>
                  ) : null}

                  <div
                    className={`mt-6 pt-2 ${
                      hasExternalLinks
                        ? "grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3"
                        : "flex"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        setTriggerEl(e.currentTarget);
                        openProject(project.id);
                      }}
                      className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[12px] border border-border-hover bg-surface-2 px-4 text-sm font-medium text-text transition duration-150 hover:border-accent/40 hover:text-accent-ink active:scale-[0.98] ${
                        hasExternalLinks ? "col-span-2 sm:w-auto" : "w-full sm:w-auto"
                      }`}
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
                      <span>View details</span>
                    </button>

                    {project.github ? (
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[12px] border border-border bg-surface px-4 text-sm font-medium text-muted transition duration-150 hover:border-border-hover hover:text-text active:scale-[0.98]"
                      >
                        <GitHubIcon className="h-4 w-4" aria-hidden="true" />
                        <span>GitHub</span>
                      </a>
                    ) : null}

                    {project.live ? (
                      <a
                        href={project.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[12px] bg-btn-primary px-4 text-sm font-medium text-btn-primary-fg transition duration-150 hover:brightness-110 active:scale-[0.98]"
                      >
                        <span>Live</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ProjectSheet
        project={selectedProject}
        hasPrev={activeIndex > 0}
        hasNext={activeIndex >= 0 && activeIndex < projects.length - 1}
        onPrev={() => {
          if (activeIndex > 0) openProject(projects[activeIndex - 1].id);
        }}
        onNext={() => {
          if (activeIndex >= 0 && activeIndex < projects.length - 1) {
            openProject(projects[activeIndex + 1].id);
          }
        }}
        onClose={() => {
          closeProject();
          triggerEl?.focus();
        }}
      />
    </Section>
  );
}
