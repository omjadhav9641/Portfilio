import type { ProfileContent } from "@/lib/content";

interface BrandProps {
  profile: Pick<ProfileContent, "monogram" | "shortName" | "brandTagline">;
  href?: string;
  className?: string;
}

export function Brand({ profile, href = "#home", className = "" }: BrandProps) {
  return (
    <a
      href={href}
      className={`group inline-flex min-h-[44px] items-center gap-2.5 rounded-[12px] pr-1 transition duration-150 active:scale-[0.98] ${className}`}
    >
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-border-hover bg-surface text-xs font-bold tracking-tight text-text shadow-xs ring-1 ring-inset ring-white/25 transition-colors duration-150 group-hover:border-accent/50">
        <span>{profile.monogram || "OJ"}</span>
        <span
          className="absolute right-1.5 bottom-1.5 h-1.5 w-1.5 rounded-full bg-accent"
          aria-hidden="true"
        />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-sm font-semibold tracking-[-0.02em] text-text transition-colors duration-150 group-hover:text-accent-ink">
          {profile.shortName || "Om Jadhav"}
        </span>
        {profile.brandTagline ? (
          <span className="hidden font-mono text-[10px] tracking-wide text-subtle lg:block">
            {profile.brandTagline}
          </span>
        ) : null}
      </span>
    </a>
  );
}
