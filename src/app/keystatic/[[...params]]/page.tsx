import type { Metadata } from "next";
import Link from "next/link";
import KeystaticPage from "../keystatic";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "CMS",
  robots: {
    index: false,
    follow: false,
  },
};

export default function Page() {
  const isVercel = Boolean(process.env.VERCEL || process.env.VERCEL_ENV);

  const envStatus = [
    {
      name: "NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO",
      configured: Boolean(
        process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO?.trim().includes("/")
      ),
      hint: "omjadhav9641/Portfilio",
    },
    {
      name: "NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG",
      configured: Boolean(process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG?.trim()),
      hint: "your-keystatic-github-app-slug",
    },
    {
      name: "KEYSTATIC_GITHUB_CLIENT_ID",
      configured: Boolean(process.env.KEYSTATIC_GITHUB_CLIENT_ID?.trim()),
      hint: "From your GitHub App settings",
    },
    {
      name: "KEYSTATIC_GITHUB_CLIENT_SECRET",
      configured: Boolean(process.env.KEYSTATIC_GITHUB_CLIENT_SECRET?.trim()),
      hint: "From your GitHub App settings",
    },
    {
      name: "KEYSTATIC_SECRET",
      configured: Boolean(
        process.env.KEYSTATIC_SECRET &&
          process.env.KEYSTATIC_SECRET.trim().length >= 32
      ),
      hint: "Random 32+ character string",
    },
  ];

  const isGithubConfigured = envStatus.every((item) => item.configured);

  if (isVercel && !isGithubConfigured) {
    const prodHost =
      process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
      "omjadhavdev.vercel.app";
    const callbackUrl = `https://${prodHost}/api/keystatic/github/oauth/callback`;

    return (
      <main className="mx-auto max-w-2xl px-6 py-12 font-sans text-zinc-900">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 font-mono text-xs font-medium text-amber-800">
            GitHub Storage Setup Needed on Vercel
          </div>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-zinc-950">
            Connect Keystatic to GitHub to save changes online
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-zinc-600">
            Vercel hosts deployments on a read-only filesystem, so local mode
            cannot create or update files directly on the server. Connecting
            Keystatic&apos;s GitHub mode lets edits here commit directly to your{" "}
            <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs text-zinc-900">
              omjadhav9641/Portfilio
            </code>{" "}
            repository and trigger automatic Vercel updates.
          </p>

          <div className="mt-6">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Vercel Environment Variables Status
            </h2>
            <ul className="mt-2.5 divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-zinc-50/60">
              {envStatus.map((item) => (
                <li
                  key={item.name}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs"
                >
                  <div>
                    <code className="font-mono font-semibold text-zinc-900">
                      {item.name}
                    </code>
                    <p className="mt-0.5 text-zinc-500">{item.hint}</p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium ${
                      item.configured
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {item.configured ? "Configured" : "Missing"}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 space-y-2 text-sm text-zinc-700">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-500">
              How to enable online editing (once)
            </h2>
            <ol className="list-decimal space-y-1.5 pl-5 text-xs leading-relaxed sm:text-sm">
              <li>
                Create a GitHub App at{" "}
                <a
                  href="https://github.com/settings/apps/new"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-rose-600 underline"
                >
                  github.com/settings/apps/new
                </a>{" "}
                with Callback URL{" "}
                <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[11px]">
                  {callbackUrl}
                </code>
                , enable &ldquo;Request user authorization (OAuth) during
                installation&rdquo;, and grant Repository Permissions:{" "}
                <strong>Contents (Read &amp; write)</strong>,{" "}
                <strong>Pull requests (Read &amp; write)</strong>, and{" "}
                <strong>Metadata (Read-only)</strong>.
              </li>
              <li>
                Install the GitHub App on{" "}
                <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[11px]">
                  omjadhav9641/Portfilio
                </code>
                .
              </li>
              <li>
                Add all 5 variables above in{" "}
                <strong>Vercel Project Settings → Environment Variables</strong>
                , then redeploy.
              </li>
            </ol>
          </div>

          <div className="mt-6 rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-xs leading-relaxed text-zinc-700">
            <strong className="text-zinc-900">Quick local option:</strong> Run{" "}
            <code className="rounded bg-white px-1.5 py-0.5 font-mono">
              npm run dev
            </code>{" "}
            locally, edit at{" "}
            <code className="rounded bg-white px-1.5 py-0.5 font-mono">
              http://localhost:3000/keystatic
            </code>
            , then commit and push to{" "}
            <code className="rounded bg-white px-1.5 py-0.5 font-mono">
              main
            </code>
            .
          </div>

          <div className="mt-6">
            <Link
              href="/"
              className="inline-flex items-center rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs font-medium text-zinc-900 hover:bg-zinc-50"
            >
              ← Back to Portfolio
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return <KeystaticPage />;
}
