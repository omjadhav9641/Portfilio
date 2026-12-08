import { revalidatePath } from "next/cache";
import { makeRouteHandler } from "@keystatic/next/route-handler";
import config from "../../../../../keystatic.config";

const handler = makeRouteHandler({
  config,
});

export const GET = handler.GET;

export async function POST(request: Request) {
  const response = await handler.POST(request);

  if (response.ok && config.storage.kind === "local") {
    try {
      revalidatePath("/");
      revalidatePath("/sitemap.xml");
    } catch {
      // Ignore revalidation errors outside Next.js request lifecycle
    }
  }

  return response;
}
