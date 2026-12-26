import { absoluteUrl, ogImagePath } from "@/lib/seo/metadata";
import type { CompanyFactsDTO, ProductDetailDTO, ServicePageDTO, TeamMemberDTO } from "@/lib/content/types";
import { team } from "@/content/team";
import { PLATFORM_LABELS } from "@/lib/labels";

type JsonLd = Record<string, unknown>;

/** Search engines prefer two-letter country codes (ISO 3166-1) in addresses. */
const COUNTRY_CODES: Record<string, string> = { bangladesh: "BD" };
const countryCode = (country: string) => COUNTRY_CODES[country.trim().toLowerCase()] ?? country;

const ORG_ID = () => absoluteUrl("/#organization");
const WEBSITE_ID = () => absoluteUrl("/#website");

const OWN_PERSON_IDS = new Map(team.flatMap((m) => (m.personId ? [[m.slug, m.personId] as const] : [])));

/** A team member's Person @id: the one their own website uses, or their profile page's. */
export const personId = (slug: string) => OWN_PERSON_IDS.get(slug) ?? absoluteUrl(`/team/${slug}#person`);

/** Search engines prefer two-letter country codes (ISO 3166-1) in addresses. */
function postalAddress(facts: CompanyFactsDTO): JsonLd | null {
  const a = facts.address;
  if (!a) return null;
  return {
    "@type": "PostalAddress",
    streetAddress: [a.line1, a.line2].filter(Boolean).join(", "),
    ...(a.city ? { addressLocality: a.city } : {}),
    ...(a.region ? { addressRegion: a.region } : {}),
    ...(a.postalCode ? { postalCode: a.postalCode } : {}),
    ...(a.country ? { addressCountry: countryCode(a.country) } : {}),
  };
}

/**
 * The company. `full` on / and /about; `compact` elsewhere, so references to
 * the organization @id resolve on every page.
 */
export function organizationNode(facts: CompanyFactsDTO, mode: "full" | "compact" = "compact"): JsonLd {
  const type = facts.address?.line1 && facts.address.city ? ["Organization", "ProfessionalService"] : "Organization";
  const sameAs = facts.social.map((s) => s.url);
  const compact = {
    "@type": type,
    "@id": ORG_ID(),
    name: facts.name,
    url: absoluteUrl("/"),
    logo: { "@type": "ImageObject", url: facts.logoUrl, width: 512, height: 512 },
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
  if (mode === "compact") return compact;
  const address = postalAddress(facts);
  return {
    ...compact,
    ...(facts.alternateName ? { alternateName: facts.alternateName } : {}),
    description: facts.description,
    disambiguatingDescription: facts.disambiguatingDescription,
    image: facts.logoUrl,
    ...(facts.email ? { email: facts.email } : {}),
    ...(facts.foundingYear ? { foundingDate: facts.foundingYear } : {}),
    ...(facts.founders.length > 0
      ? { founder: facts.founders.map((m) => ({ "@type": "Person", "@id": personId(m.slug), name: m.name, jobTitle: m.position })) }
      : {}),
    ...(facts.leadership.length > 0 ? { numberOfEmployees: { "@type": "QuantitativeValue", minValue: facts.leadership.length } } : {}),
    ...(address ? { address } : {}),
    ...(facts.location ? { location: { "@type": "Place", name: facts.location, ...(address ? { address } : {}) } } : {}),
    areaServed: "Worldwide",
    ...(facts.email
      ? { contactPoint: [{ "@type": "ContactPoint", contactType: "customer support", email: facts.email, availableLanguage: ["English"] }] }
      : {}),
    knowsAbout: facts.services.map((s) => s.name),
  };
}

export function websiteNode(facts: CompanyFactsDTO): JsonLd {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID(),
    name: facts.name,
    url: absoluteUrl("/"),
    inLanguage: "en",
    publisher: { "@id": ORG_ID() },
  };
}

export type WebPageType = "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage" | "ProfilePage";

export interface PageGraphInput {
  path: string;
  name: string;
  description: string;
  type?: WebPageType;
  /** Breadcrumb trail after "Home" (omit on /). */
  breadcrumbs?: Array<{ name: string; path: string }>;
  /** The page's own nodes (Service, FAQPage, SoftwareApplication, Person, ItemList, Article…). */
  nodes?: JsonLd[];
  organization?: "full" | "compact";
  /** @id of the page's main entity (e.g. the Person on a profile page). */
  mainEntity?: string;
  /** A real content date (YYYY-MM-DD); never the build time. */
  dateModified?: string | null;
  datePublished?: string | null;
}

/** Drops "@context" from a node so it can sit inside the shared @graph. */
function inGraph(node: JsonLd): JsonLd {
  const rest = { ...node };
  delete rest["@context"];
  return rest;
}

/** One JSON-LD document per page: organization, website, web page, breadcrumbs and the page's own nodes. */
export function pageGraph(facts: CompanyFactsDTO, input: PageGraphInput): JsonLd {
  const url = absoluteUrl(input.path === "/" ? "/" : input.path);
  const pageId = `${url}#webpage`;
  const crumbs = input.path === "/" ? [] : [{ name: "Home", path: "/" }, ...(input.breadcrumbs ?? [])];
  const breadcrumb =
    crumbs.length > 1
      ? {
          "@type": "BreadcrumbList",
          "@id": `${url}#breadcrumb`,
          itemListElement: crumbs.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: absoluteUrl(item.path) })),
        }
      : null;
  const webPage = {
    "@type": input.type ?? "WebPage",
    "@id": pageId,
    url,
    name: input.name,
    description: input.description,
    isPartOf: { "@id": WEBSITE_ID() },
    publisher: { "@id": ORG_ID() },
    about: input.path === "/" || input.path === "/about" ? { "@id": ORG_ID() } : undefined,
    inLanguage: "en",
    ...(breadcrumb ? { breadcrumb: { "@id": breadcrumb["@id"] } } : {}),
    primaryImageOfPage: { "@type": "ImageObject", url: absoluteUrl(ogImagePath(input.path)) },
    ...(input.mainEntity ? { mainEntity: { "@id": input.mainEntity } } : {}),
    ...(input.datePublished ? { datePublished: input.datePublished } : {}),
    ...(input.dateModified ? { dateModified: input.dateModified } : {}),
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationNode(facts, input.organization ?? "compact"),
      websiteNode(facts),
      webPage,
      ...(breadcrumb ? [breadcrumb] : []),
      ...(input.nodes ?? []).map(inGraph),
    ],
  };
}

/**
 * A case study (Article) or an insights post (BlogPosting). The organization
 * is always the publisher; the author is a team member's Person @id when the
 * post has a named author, otherwise the organization.
 */
export function articleJsonLd(input: {
  type: "Article" | "BlogPosting";
  path: string;
  headline: string;
  description: string;
  datePublished?: string | null;
  dateModified?: string | null;
  authorPath?: string | null;
  authorName?: string | null;
  keywords?: string[];
  about?: string[];
}): JsonLd {
  const url = absoluteUrl(input.path);
  return {
    "@type": input.type,
    "@id": `${url}#article`,
    headline: input.headline,
    description: input.description,
    url,
    mainEntityOfPage: { "@id": `${url}#webpage` },
    image: absoluteUrl(ogImagePath(input.path)),
    inLanguage: "en",
    author: input.authorPath
      ? { "@type": "Person", "@id": personId(input.authorPath.replace("/team/", "")), name: input.authorName ?? undefined, url: absoluteUrl(input.authorPath) }
      : { "@id": ORG_ID() },
    publisher: { "@id": ORG_ID() },
    ...(input.datePublished ? { datePublished: input.datePublished } : {}),
    ...(input.dateModified ? { dateModified: input.dateModified } : {}),
    ...(input.keywords?.length ? { keywords: input.keywords.join(", ") } : {}),
    ...(input.about?.length ? { about: input.about.map((name) => ({ "@type": "Thing", name })) } : {}),
  };
}

/** The services as a list of Service items offered by the company (for /services). */
export function servicesJsonLd(pages: ServicePageDTO[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Services",
    itemListElement: pages.map((page, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Service",
        "@id": absoluteUrl(`/services/${page.slug}#service`),
        name: page.name,
        serviceType: page.name,
        description: page.summary,
        url: absoluteUrl(`/services/${page.slug}`),
        provider: { "@id": absoluteUrl("/#organization") },
        areaServed: "Worldwide",
      },
    })),
  };
}

/** A service page: the Service itself, provided by the company. */
export function servicePageJsonLd(page: ServicePageDTO): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": absoluteUrl(`/services/${page.slug}#service`),
    name: page.name,
    serviceType: page.name,
    description: page.quickAnswer,
    url: absoluteUrl(`/services/${page.slug}`),
    provider: { "@id": absoluteUrl("/#organization") },
    areaServed: "Worldwide",
    ...(page.audience.length > 0 ? { audience: { "@type": "BusinessAudience", audienceType: page.audience.join("; ") } } : {}),
  };
}

/** Questions answered on the page. Only use for questions visible on that page. */
export function faqJsonLd(faqs: Array<{ question: string; answer: string }>, path: string): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${absoluteUrl(path)}#faq`,
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

/** The product directory as an ItemList (for /products). */
export function productListJsonLd(products: Array<{ slug: string; name: string }>): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Products",
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteUrl(`/products/${product.slug}`),
      name: product.name,
    })),
  };
}



const CATEGORY_BY_PLATFORM: Partial<Record<string, string>> = {
  CHROME_EXTENSION: "BrowserApplication",
  FIREFOX_ADDON: "BrowserApplication",
  EDGE_ADDON: "BrowserApplication",
  SAFARI_EXTENSION: "BrowserApplication",
  WEB_APP: "WebApplication",
  WEBSITE: "WebApplication",
};

/** SoftwareApplication structured data. Offers are only emitted when pricing is known. */
export function productJsonLd(product: ProductDetailDTO): JsonLd {
  const primary = product.platforms[0];
  const applicationCategory = (primary && CATEGORY_BY_PLATFORM[primary]) ?? "UtilitiesApplication";
  const url = absoluteUrl(`/products/${product.slug}`);
  const free = product.pricing === "FREE" || product.pricing === "OPEN_SOURCE" || product.pricing === "FREEMIUM";
  const sameAs = [product.websiteUrl, product.primaryCtaUrl].filter((u): u is string => Boolean(u));
  // The developer (a team member) is the author; the company publishes it.
  const developer = product.developer;
  const author =
    developer && developer.hasProfilePage
      ? {
          "@type": "Person",
          "@id": personId(developer.slug),
          name: developer.name,
          jobTitle: developer.position,
          url: absoluteUrl(`/team/${developer.slug}`),
          worksFor: { "@id": absoluteUrl("/#organization") },
        }
      : developer
        ? { "@type": "Person", name: developer.name, jobTitle: developer.position }
        : { "@id": absoluteUrl("/#organization") };
  // No aggregateRating or review markup: store ratings come from another website.
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${url}#software`,
    name: product.name,
    description: product.whatIs ?? product.summary,
    url,
    applicationCategory,
    ...(product.platforms.length > 0
      ? { operatingSystem: product.platforms.map((p) => PLATFORM_LABELS[p]).join(", ") }
      : {}),
    ...(product.logo ? { image: absoluteUrl(product.logo.url) } : {}),
    ...(product.images.length > 0 ? { screenshot: product.images.map((img) => absoluteUrl(img.media.url)) } : {}),
    ...(product.features.length > 0 ? { featureList: product.features.map((f) => f.title) } : {}),
    ...(product.release ? { datePublished: product.release.date.slice(0, 10) } : {}),
    ...(product.updatedAt ? { dateModified: product.updatedAt } : {}),
    ...(free ? { isAccessibleForFree: true } : {}),
    ...(product.pricing === "FREE" || product.pricing === "OPEN_SOURCE"
      ? { offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } }
      : {}),
    publisher: { "@id": absoluteUrl("/#organization") },
    author,
    ...(developer ? { creator: author } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
    ...(product.primaryCtaUrl ? { installUrl: product.primaryCtaUrl } : {}),
  };
}

export function personJsonLd(member: TeamMemberDTO): JsonLd {
  const sameAs = [member.linkedinUrl, member.xUrl, member.telegramUrl, member.githubUrl, member.websiteUrl, ...member.profiles].filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": personId(member.slug),
    name: member.name,
    ...(member.alsoKnownAs ? { alternateName: member.alsoKnownAs } : {}),
    jobTitle: member.position,
    url: absoluteUrl(`/team/${member.slug}`),
    ...(member.shortBio ? { description: member.shortBio } : {}),
    ...(member.photo ? { image: absoluteUrl(member.photo.url) } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
    ...(member.focusAreas.length > 0 ? { knowsAbout: member.focusAreas } : {}),
    worksFor: { "@id": absoluteUrl("/#organization") },
  };
}

/** Serialises JSON-LD safely for embedding inside a <script> element. */
export function serializeJsonLd(data: JsonLd | JsonLd[]): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(new RegExp(String.fromCharCode(0x2028), "g"), "\\u2028")
    .replace(new RegExp(String.fromCharCode(0x2029), "g"), "\\u2029");
}
