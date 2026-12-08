import { revalidatePath } from "next/cache";
import { makeRouteHandler } from "@keystatic/next/route-handler";
import config from "../../../../../keystatic.config";

let cachedHandler: ReturnType<typeof makeRouteHandler> | null = null;

function getMissingGithubEnvVars(): string[] {
  const missing: string[] = [];
  if (!process.env.KEYSTATIC_GITHUB_CLIENT_ID?.trim()) {
    missing.push("KEYSTATIC_GITHUB_CLIENT_ID");
  }
  if (!process.env.KEYSTATIC_GITHUB_CLIENT_SECRET?.trim()) {
    missing.push("KEYSTATIC_GITHUB_CLIENT_SECRET");
  }
  if (!process.env.KEYSTATIC_SECRET?.trim()) {
    missing.push("KEYSTATIC_SECRET");
  }
  return missing;
}

function getHandler() {
  if (cachedHandler) return cachedHandler;
  cachedHandler = makeRouteHandler({ config });
  return cachedHandler;
}

function isReadOnlyError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const code = (error as { code?: string }).code;
  return code === "EROFS" || code === "EACCES" || code === "EPERM";
}

function getReadOnlyMessage(): string {
  return [
    "Keystatic cannot save in local mode on a read-only server (Vercel).",
    "Set NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO=omjadhav9641/Portfilio, NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG, KEYSTATIC_GITHUB_CLIENT_ID, KEYSTATIC_GITHUB_CLIENT_SECRET, and KEYSTATIC_SECRET in Vercel Environment Variables, then redeploy.",
  ].join(" ");
}

export async function GET(request: Request) {
  if (config.storage.kind === "github") {
    const missing = getMissingGithubEnvVars();
    if (missing.length > 0 && process.env.NODE_ENV !== "development") {
      return new Response(
        `Missing Keystatic GitHub environment variables: ${missing.join(", ")}`,
        { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } }
      );
    }
  }

  return getHandler().GET(request);
}

export async function POST(request: Request) {
  if (config.storage.kind === "github") {
    const missing = getMissingGithubEnvVars();
    if (missing.length > 0 && process.env.NODE_ENV !== "development") {
      return new Response(
        `Missing Keystatic GitHub environment variables: ${missing.join(", ")}`,
        { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } }
      );
    }
  }

  try {
    const response = await getHandler().POST(request);

    if (response.ok && config.storage.kind === "local") {
      try {
        revalidatePath("/");
        revalidatePath("/sitemap.xml");
      } catch {
        // Ignore revalidation errors outside Next.js request lifecycle
      }
    }

    return response;
  } catch (error) {
    if (
      config.storage.kind === "local" &&
      (isReadOnlyError(error) || Boolean(process.env.VERCEL))
    ) {
      return new Response(getReadOnlyMessage(), {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }
    throw error;
  }
}
