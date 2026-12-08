import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center px-5 py-16 text-center md:px-8">
      <div className="card-surface max-w-md p-8">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent-ink">
          404 / NOT FOUND
        </p>
        <h1 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-text sm:text-3xl">
          Page not found
        </h1>
        <p className="mt-3 text-base leading-[1.7] text-muted">
          The route you requested does not exist in this portfolio.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-[12px] bg-btn-primary px-5 text-sm font-medium text-btn-primary-fg transition duration-150 hover:brightness-110 active:scale-[0.98]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to home</span>
        </Link>
      </div>
    </main>
  );
}
