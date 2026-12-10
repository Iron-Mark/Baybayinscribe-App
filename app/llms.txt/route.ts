import { llmsTxt, resolveSiteOrigin } from "@/lib/site-seo";

export function GET() {
  return new Response(llmsTxt(resolveSiteOrigin()), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
