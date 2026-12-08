import type { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  variant?: "default" | "accent" | "pill";
  interactive?: boolean;
  className?: string;
}

export function Badge({
  children,
  variant = "default",
  interactive = false,
  className = "",
}: BadgeProps) {
  const base =
    "inline-flex max-w-full items-center break-words font-mono text-xs leading-snug transition-colors duration-150 ease-out";

  const variants = {
    default:
      "rounded-[8px] border border-border bg-surface-2 px-3 py-1.5 text-muted",
    accent:
      "rounded-full border border-accent/20 bg-accent-soft px-3 py-1 text-accent-ink",
    pill: "rounded-full border border-border bg-surface-2 px-3 py-1 text-muted",
  };

  const interactiveClasses = interactive
    ? "hover:border-border-hover hover:text-accent-ink"
    : "";

  return (
    <span
      className={`${base} ${variants[variant]} ${interactiveClasses} ${className}`}
    >
      {children}
    </span>
  );
}
