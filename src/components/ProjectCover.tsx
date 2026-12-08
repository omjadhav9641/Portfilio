import type { ProjectContent } from "@/lib/content";
import { Badge } from "./Badge";

interface ProjectCoverProps {
  project: ProjectContent;
}

export function ProjectCover({ project }: ProjectCoverProps) {
  const categoryLabel =
    project.categories.join(" · ") || project.period || "Engineering Build";

  return (
    <div className="relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden rounded-[12px] border border-border bg-surface-2 p-5 sm:p-6">
      {/* Subtle typographic pattern in the accent — clearly a cover, never a fake screenshot */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(var(--accent-soft) 1.5px, transparent 1.5px)",
          backgroundSize: "18px 18px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -bottom-12 h-40 w-40 rounded-full bg-accent-soft blur-2xl"
      />

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-accent-ink">
          {categoryLabel}
        </span>
        {project.period ? (
          <span className="font-mono text-[11px] text-subtle">
            {project.period}
          </span>
        ) : null}
      </div>

      <div className="relative z-10 my-auto py-2">
        <p className="break-words text-2xl font-semibold tracking-[-0.03em] text-text sm:text-3xl">
          {project.title}
        </p>
      </div>

      <div className="relative z-10 flex flex-wrap gap-1.5">
        {project.tech.slice(0, 4).map((t) => (
          <Badge key={t} className="bg-surface/90 text-[11px]">
            {t}
          </Badge>
        ))}
      </div>
    </div>
  );
}
