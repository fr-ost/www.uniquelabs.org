import { getCompany, publishedInsights } from "@/lib/content/public";
import { siteUrl } from "@/lib/env";

/** RSS 2.0 feed of published insights (drafts never appear). Built at build time. */
export const dynamic = "force-static";

const escapeXml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

const rfc822 = (day: string) => new Date(`${day}T00:00:00Z`).toUTCString();

export async function GET() {
  const base = siteUrl();
  const company = await getCompany();
  const posts = publishedInsights();
  const items = posts
    .map(
      (post) => `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${base}/insights/${post.slug}</link>
      <guid isPermaLink="true">${base}/insights/${post.slug}</guid>
      <description>${escapeXml(post.description)}</description>
      <pubDate>${rfc822(post.datePublished)}</pubDate>
      <dc:creator>${escapeXml(post.author.name)}</dc:creator>
${post.tags.map((tag) => `      <category>${escapeXml(tag)}</category>`).join("\n")}
    </item>`,
    )
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escapeXml(`${company.name} insights`)}</title>
    <link>${base}/insights</link>
    <atom:link href="${base}/insights/feed.xml" rel="self" type="application/rss+xml" />
    <description>${escapeXml(`Practical guides from ${company.name} on Web3 marketing, token launches and growth on X.`)}</description>
    <language>en</language>
${posts[0] ? `    <lastBuildDate>${rfc822(posts.map((p) => p.dateModified).sort().at(-1)!)}</lastBuildDate>\n` : ""}${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
