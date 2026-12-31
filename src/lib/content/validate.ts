import type * as Content from "@/content";

/**
 * Checks the content files for mistakes that would break pages or links:
 * duplicate or malformed slugs, references to things that don't exist, bad
 * dates and URLs. Runs on every build (and in the unit tests), so a typo
 * fails loudly instead of shipping a broken page.
 */

type ContentModule = typeof Content;

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^(\d{4})(?:-(0[1-9]|1[0-2])(?:-(0[1-9]|[12]\d|3[01]))?)?$/;
const HEX = /^#[0-9a-fA-F]{6}$/;

export function isValidDate(value: string): boolean {
  const match = DATE.exec(value);
  if (!match) return false;
  const [, y, m, d] = match;
  if (!d) return true;
  const date = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
  return date.getUTCMonth() === Number(m) - 1;
}

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function validateContent(c: ContentModule): string[] {
  const problems: string[] = [];
  const add = (where: string, message: string) => problems.push(`${where}: ${message}`);

  const checkSlugs = (kind: string, items: Array<{ slug: string }>) => {
    const seen = new Set<string>();
    for (const item of items) {
      if (!SLUG.test(item.slug)) add(`${kind} "${item.slug}"`, "slug must use lowercase letters, numbers and single dashes");
      if (seen.has(item.slug)) add(`${kind} "${item.slug}"`, "slug is used twice");
      seen.add(item.slug);
    }
    return seen;
  };
  const checkDate = (where: string, value: string | undefined) => {
    if (value !== undefined && !isValidDate(value)) add(where, `date "${value}" must look like 2025, 2025-06 or 2025-06-14`);
  };
  const checkUrl = (where: string, value: string | undefined) => {
    if (value !== undefined && !isHttpUrl(value)) add(where, `"${value}" is not a full http(s) URL`);
  };
  const checkImage = (where: string, image: { src: string } | undefined) => {
    if (image && !image.src.startsWith("/")) add(where, `image "${image.src}" must be a path in /public, e.g. /images/…`);
  };
  const checkColor = (where: string, value: string | undefined) => {
    if (value !== undefined && !HEX.test(value)) add(where, `accent colour "${value}" must look like #ff6b35`);
  };

  const categorySlugs = checkSlugs("category", c.categories);
  const productSlugs = checkSlugs("product", c.products);
  checkSlugs("project", c.projects);
  const partnerSlugs = checkSlugs("partner", c.partners);
  const partnershipSlugs = checkSlugs("partnership", c.partnerships);
  const departmentSlugs = checkSlugs("department", c.departments);
  const memberSlugs = checkSlugs("team member", c.team);

  const refs = (where: string, kind: string, values: string[] | undefined, known: Set<string>) => {
    for (const value of values ?? []) if (!known.has(value)) add(where, `unknown ${kind} "${value}"`);
  };

  checkDate("company.founded", c.company.founded);
  checkImage("company.logo", c.company.logo);
  for (const [key, email] of Object.entries(c.company.contact.emails)) {
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) add(`company.contact.emails.${key}`, `"${email}" is not an email address`);
  }
  for (const [key, url] of Object.entries(c.company.social)) if (url) checkUrl(`company.social.${key}`, url);
  checkDate("site.legal.privacyUpdated", c.site.legal.privacyUpdated);
  checkDate("site.legal.termsUpdated", c.site.legal.termsUpdated);

  for (const p of c.products) {
    const where = `product "${p.slug}"`;
    if (p.category && !categorySlugs.has(p.category)) add(where, `unknown category "${p.category}"`);
    if (p.developer && !memberSlugs.has(p.developer)) add(where, `unknown developer "${p.developer}" (use a team member slug)`);
    checkDate(where, p.released);
    checkUrl(`${where} website`, p.website);
    checkUrl(`${where} cta`, p.cta?.url);
    for (const link of p.links ?? []) checkUrl(`${where} link`, link.url);
    checkImage(`${where} logo`, p.logo);
    checkImage(`${where} cover`, p.cover);
    for (const s of p.screenshots ?? []) checkImage(`${where} screenshot`, s);
    checkColor(where, p.accentColor);
  }

  for (const p of c.projects) {
    const where = `project "${p.slug}"`;
    checkDate(where, p.date);
    refs(where, "product", p.products, productSlugs);
    refs(where, "partner", p.partners, partnerSlugs);
    for (const link of p.links ?? []) checkUrl(`${where} link`, link.url);
    checkImage(`${where} cover`, p.cover);
    for (const image of p.images ?? []) checkImage(`${where} image`, image);
    checkColor(where, p.accentColor);
  }

  for (const p of c.partners) {
    checkUrl(`partner "${p.slug}" website`, p.website);
    checkImage(`partner "${p.slug}" logo`, p.logo);
    if (p.tier !== undefined && p.tier !== 1 && p.tier !== 2) add(`partner "${p.slug}"`, "tier must be 1 or 2");
    if (p.x !== undefined && !/^[A-Za-z0-9_]{1,15}$/.test(p.x)) add(`partner "${p.slug}"`, `X handle "${p.x}" should be the username without "@"`);
  }

  for (const slug of c.homeCoins) {
    const partner = c.partners.find((p) => p.slug === slug);
    if (!partner) add("homeCoins", `unknown partner "${slug}"`);
    else if (!partner.logo) add("homeCoins", `partner "${slug}" has no logo`);
  }

  for (const p of c.partnerships) {
    const where = `partnership "${p.slug}"`;
    if (p.partners.length === 0) add(where, "needs at least one partner");
    refs(where, "partner", p.partners.map((x) => (typeof x === "string" ? x : x.slug)), partnerSlugs);
    refs(where, "product", p.products, productSlugs);
    checkDate(where, p.date);
    checkUrl(`${where} source`, p.source?.url);
    checkUrl(`${where} link`, p.link);
    checkImage(`${where} cover`, p.cover);
  }

  for (const d of c.departments) {
    if (d.lead && !memberSlugs.has(d.lead)) add(`department "${d.slug}"`, `unknown lead "${d.lead}"`);
  }

  for (const m of c.team) {
    const where = `team member "${m.slug}"`;
    if (m.department && !departmentSlugs.has(m.department)) add(where, `unknown department "${m.department}"`);
    checkDate(where, m.joined);
    checkImage(`${where} photo`, m.photo);
    for (const [key, url] of Object.entries(m.links ?? {})) checkUrl(`${where} ${key}`, url);
    for (const url of m.profiles ?? []) checkUrl(`${where} profile`, url);
    checkUrl(`${where} personId`, m.personId);
  }

  for (const m of c.milestones) {
    const where = `milestone "${m.title}"`;
    if (!isValidDate(m.date)) add(where, `date "${m.date}" must look like 2025, 2025-06 or 2025-06-14`);
    if (m.product && !productSlugs.has(m.product)) add(where, `unknown product "${m.product}"`);
    if (m.partnership && !partnershipSlugs.has(m.partnership)) add(where, `unknown partnership "${m.partnership}"`);
    checkUrl(`${where} source`, m.source?.url);
    checkImage(`${where} image`, m.image);
  }

  for (const cap of c.capabilities) refs(`capability "${cap.title}"`, "product", cap.products, productSlugs);

  for (const p of c.projects) {
    const where = `project "${p.slug}"`;
    checkDate(`${where} updatedAt`, p.updatedAt);
    for (const r of p.results ?? []) checkUrl(`${where} result source`, r.sourceUrl);
    if (p.published && /\[TEAM INPUT/.test(JSON.stringify(p))) add(where, "still has [TEAM INPUT] markers; fill them in or keep published: false");
  }
  for (const p of c.products) {
    checkDate(`product "${p.slug}" updatedAt`, p.updatedAt);
    for (const faq of p.faqs ?? []) if (!faq.question || !faq.answer) add(`product "${p.slug}"`, "every FAQ needs a question and an answer");
  }
  for (const p of c.partners) checkUrl(`partner "${p.slug}" proofUrl`, p.proofUrl);
  checkDate("partnersUpdated", c.partnersUpdated);

  const servicePageSlugs = checkSlugs("service page", c.servicePages);
  for (const cap of c.capabilities) {
    if (cap.page && !servicePageSlugs.has(cap.page)) add(`capability "${cap.title}"`, `unknown service page "${cap.page}"`);
  }
  const partnerRoles = new Set(c.partners.map((p) => p.role).filter(Boolean));
  for (const p of c.projects) refs(`project "${p.slug}"`, "service page", p.servicePages, servicePageSlugs);
  checkSlugs("insight", c.insights);
  for (const post of c.insights) {
    const where = `insight "${post.slug}"`;
    if (!memberSlugs.has(post.author)) add(where, `unknown author "${post.author}" (use a team member slug)`);
    checkDate(`${where} datePublished`, post.datePublished);
    checkDate(`${where} dateModified`, post.dateModified);
    refs(where, "service page", post.servicePages, servicePageSlugs);
    refs(where, "product", post.products, productSlugs);
    if (!post.draft && /\[TEAM INPUT/.test(post.body)) add(where, "still has [TEAM INPUT] markers; fill them in or keep draft: true");
  }
  for (const page of c.servicePages) {
    const where = `service page "${page.slug}"`;
    checkDate(`${where} updatedAt`, page.updatedAt);
    refs(where, "product", page.products, productSlugs);
    refs(where, "service page", page.related, servicePageSlugs);
    if ((page.related ?? []).includes(page.slug)) add(where, "lists itself as related");
    for (const role of page.proofRoles ?? []) {
      if (!partnerRoles.has(role)) add(where, `no partner has the role "${role}" (check spelling against partnerships.ts)`);
    }
    if (page.seo.title.length > 46) add(where, `search title is ${page.seo.title.length} characters (max 46; " | Unique Labs" is added)`);
    const d = page.seo.description.length;
    if (d < 120 || d > 155) add(where, `search description is ${d} characters (keep it between 120 and 155)`);
    if (page.faqs.length === 0) add(where, "needs at least one FAQ");
  }

  return problems;
}
