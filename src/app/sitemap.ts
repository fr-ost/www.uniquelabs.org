import type { MetadataRoute } from "next";
import {
  getSitemapEntries,
  getServicePages,
  indexableProductSlugs,
  productUpdatedDates,
  publishedInsights,
  publishedProjects,
} from "@/lib/content/public";
import { siteUrl } from "@/lib/env";
import { lastModified } from "@/lib/seo/last-modified";

/**
 * Indexable pages only. Noindex pages (drafts, unpublished case studies,
 * private products, empty sections) are never listed. <lastmod> is a real
 * content date: the page's `updatedAt` where the content has one, otherwise
 * the last git change of the files the page is built from. No changefreq or
 * priority: search engines ignore them.
 */
const STATIC_ROUTES: Array<{ path: string; sources: string[] }> = [
  { path: "/", sources: ["src/app/(site)/page.tsx", "src/content"] },
  { path: "/services", sources: ["src/app/(site)/services/page.tsx", "src/content/capabilities.ts", "src/content/service-pages.ts"] },
  { path: "/products", sources: ["src/app/(site)/products/page.tsx", "src/content/products.ts"] },
  { path: "/partnerships", sources: ["src/app/(site)/partnerships/page.tsx", "src/content/partnerships.ts"] },
  { path: "/about", sources: ["src/app/(site)/about", "src/content/company.ts"] },
  { path: "/team", sources: ["src/app/(site)/team/page.tsx", "src/content/team.ts"] },
  { path: "/journey", sources: ["src/app/(site)/journey", "src/content/milestones.ts"] },
  { path: "/press", sources: ["src/app/(site)/press", "src/content/company.ts", "public/brand"] },
  { path: "/contact", sources: ["src/app/(site)/contact", "src/content/company.ts", "src/content/team.ts"] },
  { path: "/privacy", sources: ["src/content/site.ts"] },
  { path: "/terms", sources: ["src/content/site.ts"] },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [entries, services] = await Promise.all([getSitemapEntries(), getServicePages()]);
  const productDates = productUpdatedDates();
  const projects = publishedProjects();
  const insights = publishedInsights();

  const entry = (path: string, date: string | null | undefined, sources: string[]) => {
    const fromContent = date ? new Date(`${date}T00:00:00Z`) : null;
    const lastmod = fromContent ?? lastModified(...sources);
    return { url: `${base}${path === "/" ? "" : path}`, ...(lastmod ? { lastModified: lastmod } : {}) };
  };

  return [
    ...STATIC_ROUTES.map((route) => entry(route.path, null, route.sources)),
    ...services.map((page) => entry(`/services/${page.slug}`, page.updatedAt, ["src/app/(site)/services/[slug]", "src/content/service-pages.ts"])),
    ...indexableProductSlugs().map((slug) => entry(`/products/${slug}`, productDates[slug], ["src/app/(site)/products/[slug]", "src/content/products.ts"])),
    // Listed only once something is published (the pages are noindex until then).
    ...(projects.length > 0 ? [entry("/projects", null, ["src/content/projects.ts"])] : []),
    ...projects.map((p) => entry(`/projects/${p.slug}`, p.updatedAt, ["src/app/(site)/projects/[slug]", "src/content/projects.ts"])),
    ...(insights.length > 0 ? [entry("/insights", insights.map((p) => p.dateModified).sort().at(-1), ["src/content/insights.ts"])] : []),
    ...insights.map((p) => entry(`/insights/${p.slug}`, p.dateModified, ["src/content/insights.ts"])),
    ...entries.partnerships.map((slug) => entry(`/partnerships/${slug}`, null, ["src/content/partnerships.ts"])),
    ...entries.team.map((slug) => entry(`/team/${slug}`, null, ["src/app/(site)/team/[slug]", "src/content/team.ts"])),
  ];
}
