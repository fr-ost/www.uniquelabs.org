import { buildLlmsFullTxt } from "@/lib/seo/llms";

/** Plain Markdown summary of the site for AI assistants (llmstxt.org). Built at build time. */
export const dynamic = "force-static";

export async function GET() {
  return new Response(await buildLlmsFullTxt(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
