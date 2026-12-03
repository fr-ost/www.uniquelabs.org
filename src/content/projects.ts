import type { ProjectInput } from "./schema";

/**
 * Projects and case studies, in display order. Add only real work with real,
 * checkable results. A project is shown on the live site only when
 * `published: true`; unpublished entries render in development only, so the
 * team can preview them. /projects stays out of search and the sitemap, and
 * the footer link stays hidden, until at least one project is published.
 *
 * Fields:
 *   slug, title, summary          required
 *   client                        client name, partner or "Internal"
 *   problem                       what the client needed (Markdown)
 *   approach                      what we did (Markdown)
 *   results                       verifiable results only, each with a public
 *                                 source link when possible
 *   servicePages                  service page slugs from service-pages.ts
 *   products, partners            slugs from products.ts / partnerships.ts
 *   date, updatedAt               YYYY-MM-DD
 *   published                     true to show it on the live site
 */
export const projects: ProjectInput[] = [
  // TEMPLATE. Not published and not real: it only shows the shape of a case
  // study in development. Replace every [TEAM INPUT] before publishing, or
  // delete this entry.
  {
    slug: "case-study-template",
    title: "Case study template",
    summary: "[TEAM INPUT: one or two sentences: who the client is and what changed for them.]",
    client: "[TEAM INPUT: client name, with their permission]",
    status: "COMPLETED",
    date: "2026-12-03",
    updatedAt: "2026-12-03",
    problem: "[TEAM INPUT: what the client needed and why. Two or three short paragraphs.]",
    approach: "[TEAM INPUT: what we did, step by step. Name the channels, the creators and the timeline.]",
    results: [{ text: "[TEAM INPUT: one verifiable result, for example a public post, a dashboard or an announcement.]" }],
    servicePages: ["koc-marketing"],
    published: false,
  },
];
