import {
  getCompanyFacts,
  getMilestones,
  getPartnerTiers,
  getProduct,
  getServicePages,
  getTeam,
  publishedInsights,
  publishedProjects,
} from "@/lib/content/public";
import type { ProductDetailDTO } from "@/lib/content/types";
import { siteUrl } from "@/lib/env";
import { PRICING_LABELS, RELEASE_STAGE_LABELS } from "@/lib/labels";
import { formatDate } from "@/lib/utils";

/**
 * /llms.txt and /llms-full.txt (see llmstxt.org): a plain Markdown summary of
 * the site for AI assistants. Everything here is built from the same content
 * and company facts as the pages, so it never says more than the site does.
 */

const url = (path: string) => `${siteUrl()}${path === "/" ? "" : path}`;

async function factLines(): Promise<string[]> {
  const facts = await getCompanyFacts();
  return [
    ...(facts.foundingYear ? [`- Founded: ${facts.foundingYear}`] : []),
    ...(facts.location ? [`- Headquarters: ${facts.location}${facts.addressLine ? ` (${facts.addressLine})` : ""}`] : []),
    ...(facts.leadership.length ? [`- Leadership: ${facts.leadership.map((p) => `${p.name}, ${p.position}`).join("; ")}`] : []),
    `- Partners: ${facts.counts.partners} (${facts.counts.tier1Partners} Tier 1), as of ${formatDate(facts.partnersUpdated, "MONTH")}`,
    `- Services: ${facts.services.map((s) => s.name).join(", ")}`,
    ...(facts.email ? [`- Contact: ${facts.email}`] : []),
    ...(facts.social.length ? [`- Official profiles: ${facts.social.map((s) => s.url).join(", ")}`] : []),
    `- Website: ${facts.url}`,
  ];
}

/** The one person who developed every product listed, if there is one. */
function soleDeveloper(products: ProductDetailDTO[]): ProductDetailDTO["developer"] {
  const first = products[0]?.developer ?? null;
  return first && products.every((p) => p.developer?.slug === first.slug) ? first : null;
}

export async function buildLlmsTxt(): Promise<string> {
  const facts = await getCompanyFacts();
  const publicProducts = facts.products.filter((p) => !facts.privateProducts.includes(p.slug));
  const developedBy = soleDeveloper((await Promise.all(publicProducts.map((p) => getProduct(p.slug)))).filter((p) => p !== null));
  const insights = publishedInsights();
  const projects = publishedProjects();
  const lines = [
    `# ${facts.name}`,
    "",
    `> ${facts.disambiguatingDescription}`,
    "",
    facts.boilerplate,
    "",
    ...(await factLines()),
    "",
    "## Services",
    "",
    ...facts.services.map((s) => `- [${s.name}](${url(`/services/${s.slug}`)}): ${s.summary}`),
    "",
    "## Products",
    "",
    ...(developedBy
      ? [
          `All developed by ${developedBy.hasProfilePage ? `[${developedBy.name}](${url(`/team/${developedBy.slug}`)})` : developedBy.name}, ${developedBy.position}, and published by ${facts.name}.`,
          "",
        ]
      : []),
    ...publicProducts.map((p) => `- [${p.name}](${url(`/products/${p.slug}`)})${p.tagline ? `: ${p.tagline}` : ""}`),
    "",
    "## Company",
    "",
    `- [About](${url("/about")}): who we are, mission and key facts`,
    `- [Team](${url("/team")}): the people who run ${facts.name}`,
    `- [Journey](${url("/journey")}): our story since ${facts.foundingYear ?? "the start"}, year by year`,
    `- [Partnerships](${url("/partnerships")}): exchanges, launchpads and ecosystems we have worked with`,
    `- [Press](${url("/press")}): boilerplate, key facts and logo files`,
    `- [Contact](${url("/contact")}): email and Telegram`,
    ...(projects.length ? [`- [Case studies](${url("/projects")})`] : []),
    ...(insights.length
      ? ["", "## Insights", "", ...insights.map((p) => `- [${p.title}](${url(`/insights/${p.slug}`)}): ${p.description}`)]
      : []),
    "",
    "## Optional",
    "",
    `- [Full text for AI assistants](${url("/llms-full.txt")})`,
    `- [Sitemap](${url("/sitemap.xml")})`,
    `- [Privacy Policy](${url("/privacy")})`,
    `- [Terms of Use](${url("/terms")})`,
    "",
  ];
  return lines.join("\n");
}

export async function buildLlmsFullTxt(): Promise<string> {
  const [facts, services, milestones, tiers, team] = await Promise.all([
    getCompanyFacts(),
    getServicePages(),
    getMilestones(),
    getPartnerTiers(),
    getTeam(),
  ]);
  const publicProducts = facts.products.filter((p) => !facts.privateProducts.includes(p.slug));
  const products = (await Promise.all(publicProducts.map((p) => getProduct(p.slug)))).filter((p) => p !== null);
  const out: string[] = [
    `# ${facts.name}`,
    "",
    `> ${facts.disambiguatingDescription}`,
    "",
    facts.boilerplate,
    "",
    "## Key facts",
    "",
    ...(await factLines()),
    "",
    "## Leadership",
    "",
    ...team.leadership.map((m) => `- [${m.name}](${url(`/team/${m.slug}`)}), ${m.position}`),
    "",
    "## Services",
    "",
  ];
  for (const page of services) {
    out.push(`### ${page.name}`, "", `URL: ${url(`/services/${page.slug}`)}`, "", page.quickAnswer, "");
    for (const section of page.sections) out.push(`#### ${section.heading}`, "", section.body.trim(), "");
    if (page.faqs.length) {
      out.push("#### Questions and answers", "");
      for (const faq of page.faqs) out.push(`**${faq.question}**`, "", faq.answer, "");
    }
  }
  const developedBy = soleDeveloper(products);
  out.push(
    "## Products",
    "",
    `All products are built in-house by ${facts.name}.${developedBy ? ` ${developedBy.name}, ${developedBy.position}, developed every one of them.` : ""}`,
    "",
  );
  for (const p of products) {
    out.push(`### ${p.name}`, "", `URL: ${url(`/products/${p.slug}`)}`);
    if (p.developer) {
      out.push(`Developed by: ${p.developer.name}, ${p.developer.position}${p.developer.hasProfilePage ? ` (${url(`/team/${p.developer.slug}`)})` : ""}. Published by: ${facts.name}.`);
    }
    out.push(`Status: ${RELEASE_STAGE_LABELS[p.stage]}. Pricing: ${PRICING_LABELS[p.pricing]}.`);
    if (p.primaryCtaUrl) out.push(`Get it: ${p.primaryCtaUrl}`);
    out.push("", p.whatIs ?? p.summary, "");
    if (p.features.length) {
      out.push("Key features:", "", ...p.features.map((f) => `- ${f.title}${f.description ? `: ${f.description}` : ""}`), "");
    }
    if (p.privacy) out.push(`Privacy: ${p.privacy}${p.privacyUrl ? ` Policy: ${p.privacyUrl}` : ""}`, "");
    for (const faq of p.faqs) out.push(`**${faq.question}**`, "", faq.answer, "");
  }
  out.push(
    "## Partners",
    "",
    `${facts.counts.partners} partners, ${facts.counts.tier1Partners} of them Tier 1, as of ${formatDate(facts.partnersUpdated, "MONTH")}. ${facts.partnersNote}`,
    "",
    `Tier 1: ${tiers.tier1.map((p) => p.name).join(", ")}.`,
    "",
    `Full list: ${url("/partnerships")}`,
    "",
    "## Journey",
    "",
    ...milestones.map((m) => `- ${formatDate(m.date, m.precision)}: ${m.title.replace(/[.!?]$/, "")}${m.description ? `. ${m.description}` : ""}`),
    "",
  );
  return out.join("\n").replace(/\n{3,}/g, "\n\n");
}
