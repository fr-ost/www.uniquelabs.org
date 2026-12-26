/**
 * Shapes of the content files in this folder. Every page of the website is
 * built from these files, edit them to change what the site says.
 * See docs/CONTENT.md for a step-by-step guide.
 */
import type {
  LinkKind,
  MilestoneKind,
  PartnershipCategory,
  Platform,
  PricingModel,
  ProjectStatus,
  ReleaseStage,
  SocialPlatform,
} from "@/lib/content/enums";
import type { CapabilityIcon } from "@/lib/labels";

export type {
  LinkKind,
  MilestoneKind,
  PartnershipCategory,
  Platform,
  PricingModel,
  ProjectStatus,
  ReleaseStage,
  SocialPlatform,
  CapabilityIcon,
};

/**
 * An image stored in /public, referenced by its path, e.g.
 * "/images/products/tabnest/logo.png". Give width/height (pixels) for
 * images shown at their natural size, such as logos.
 */
export interface ImageInput {
  src: string;
  alt?: string;
  width?: number;
  height?: number;
}

/** "2025", "2025-06" or "2025-06-14", the precision shown follows what you write. */
export type DateInput = string;

export interface LinkInput {
  url: string;
  label?: string;
  kind?: LinkKind;
}

export interface SocialLinkInput {
  platform: SocialPlatform;
  url: string;
  label?: string;
}

/**
 * The company's own profiles elsewhere. Fill only real, official accounts;
 * empty ones are not shown anywhere (footer, structured data, llms.txt).
 */
export interface CompanySocialInput {
  x?: string;
  telegram?: string;
  linkedin?: string;
  github?: string;
  crunchbase?: string;
  /** The Chrome Web Store publisher (developer) page that lists all our extensions. */
  chromeWebStore?: string;
  productHunt?: string;
}

export interface CompanyInput {
  name: string;
  /** Other spellings people use, e.g. "UniqueLabs". */
  alternateName?: string;
  legalName?: string;
  tagline: string;
  shortDescription: string;
  /** Only shown when set. */
  founded?: DateInput;
  logo?: ImageInput;
  hero: {
    eyebrow?: string;
    headline: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
  };
  intro: { heading: string; body: string };
  about: {
    whoWeAre: string;
    whyWeExist: string;
    mission: string;
    vision: string;
    approach: string;
    longTermDirection: string;
    philosophyIntro: string;
  };
  whatWeDoIntro: string;
  /** Introduction for the "How we're organised" section (company structure). */
  structureIntro: string;
  closing: { headline: string; body: string };
  contact: {
    intro?: string;
    /** Addresses are shown on the Contact page and in the footer when set. */
    emails: { general?: string; business?: string; partnerships?: string; press?: string };
    country?: string;
    address?: { line1: string; line2?: string; city?: string; region?: string; postalCode?: string; country?: string };
  };
  /** Official profiles, one per key. Leave a key empty until the profile exists. */
  social: CompanySocialInput;
}

export interface SiteInput {
  seo: {
    title: string;
    /** "%s" is replaced by the page title. */
    titleTemplate: string;
    description: string;
    googleSiteVerification?: string;
    bingSiteVerification?: string;
    /** Default share image; branded images are generated when empty. */
    ogImage?: ImageInput;
  };
  legal: {
    /** Markdown. Tokens: {{company}}, {{site}}, {{contact}}. */
    privacyPolicy: string;
    privacyUpdated: DateInput;
    termsOfUse: string;
    termsUpdated: DateInput;
  };
}

export interface PrincipleInput {
  title: string;
  description: string;
}

export interface CapabilityInput {
  title: string;
  summary: string;
  description?: string;
  icon?: CapabilityIcon;
  featured?: boolean;
  /** Product slugs related to this focus area. */
  products?: string[];
  /** Slug of this service's own page in service-pages.ts (linked from /services and the home page). */
  page?: string;
}

/**
 * A service's own page: /services/<slug>. Write facts only, what the service
 * is, what we do, who it is for. Proof comes from partners.ts (by role), never
 * from invented results.
 */
export interface ServicePageInput {
  /** URL: /services/<slug> */
  slug: string;
  /** Short name for lists, breadcrumbs and the footer, e.g. "KOC marketing". */
  name: string;
  /** The page heading (H1). */
  title: string;
  /** One line for the service cards. */
  summary: string;
  /** 40 to 70 words under the heading: the direct answer to "what is it and what do you do?" */
  quickAnswer: string;
  icon?: CapabilityIcon;
  /** Who the service is for (short items). */
  audience?: string[];
  /** The body, section by section (Markdown). */
  sections: Array<{ heading: string; body: string }>;
  /** Partner roles, exactly as written in partnerships.ts, whose partners are shown as proof. */
  proofRoles?: string[];
  /** Product slugs shown on the page. */
  products?: string[];
  /** Questions answered on the page (also used for FAQ structured data). */
  faqs: Array<{ question: string; answer: string }>;
  /** Slugs of related service pages. */
  related?: string[];
  /** Search title (at most 46 characters; " | Unique Labs" is added) and description (140 to 155 characters). */
  seo: { title: string; description: string };
  /** When the page content last changed (YYYY-MM-DD). Shown as "Last updated" and used in the sitemap. */
  updatedAt?: DateInput;
}

export interface CategoryInput {
  slug: string;
  name: string;
  description?: string;
}

export interface ProductInput {
  /** URL: /products/<slug>, lowercase letters, numbers and dashes. */
  slug: string;
  name: string;
  /** One short line, e.g. "Calm, organised browsing." */
  tagline?: string;
  /** One or two sentences for cards and search results. */
  summary: string;
  /** Long description (Markdown). */
  description?: string;
  /** A category slug from `categories`. */
  category?: string;
  platforms?: Platform[];
  /** AVAILABLE (live) · BETA · COMING_SOON · PRIVATE (proprietary, not offered publicly) · DISCONTINUED */
  stage: ReleaseStage;
  /**
   * Team member slug of the person who developed it. Shown as "Developed by" on the
   * product page, answered in its FAQ, used as the author in its structured data and
   * listed on that person's profile.
   */
  developer?: string;
  pricing?: PricingModel;
  audience?: string;
  released?: DateInput;
  website?: string;
  /** Main button, e.g. { label: "Add to Chrome", url: "https://chromewebstore.google.com/…" } */
  cta?: { label: string; url: string };
  logo?: ImageInput;
  cover?: ImageInput;
  screenshots?: Array<ImageInput & { caption?: string }>;
  features?: Array<{ title: string; description?: string }>;
  links?: LinkInput[];
  /** Hex colour used for accents, e.g. "#ff6b35". */
  accentColor?: string;
  /** Show on the home page. */
  featured?: boolean;
  /** "What is <Product>?": 2 to 3 sentences, facts only. */
  whatIs?: string;
  /** How the product handles data (facts from the product and its privacy policy). */
  privacy?: string;
  /** Questions answered on the product page (also FAQ structured data). */
  faqs?: Array<{ question: string; answer: string }>;
  /** When the page content last changed (YYYY-MM-DD). Shown as "Last updated" and used in the sitemap. */
  updatedAt?: DateInput;
  seo?: { title?: string; description?: string };
}

export interface ProjectInput {
  /** URL: /projects/<slug> */
  slug: string;
  title: string;
  summary: string;
  /** Long description (Markdown): the challenge, what was built, how. */
  description?: string;
  /** Results or impact (Markdown). Only real, verifiable outcomes. */
  outcome?: string;
  /** Who it was for (a client, partner or "Internal"). */
  client?: string;
  /** IN_PROGRESS · COMPLETED · ONGOING · CONCEPT */
  status: ProjectStatus;
  date?: DateInput;
  /** What we did, e.g. ["Product design", "Chrome extension", "Web app"]. */
  services?: string[];
  cover?: ImageInput;
  images?: Array<ImageInput & { caption?: string }>;
  links?: LinkInput[];
  /** Related product slugs. */
  products?: string[];
  /** Partner slugs from partnerships.ts. */
  partners?: string[];
  accentColor?: string;
  featured?: boolean;
  /**
   * Case-study fields. A project appears on the live site only when
   * `published` is true (drafts show in development only).
   */
  published?: boolean;
  /** What the client needed (Markdown). */
  problem?: string;
  /** What we did (Markdown). */
  approach?: string;
  /** Only verifiable results, each with a public source link when possible. */
  results?: Array<{ text: string; sourceUrl?: string }>;
  /** Service page slugs (service-pages.ts) used in this project. */
  servicePages?: string[];
  /** When the case study last changed (YYYY-MM-DD). */
  updatedAt?: DateInput;
}

export interface PartnerInput {
  slug: string;
  name: string;
  website?: string;
  /** X/Twitter handle without "@". */
  x?: string;
  /** A public post, announcement or campaign page that shows our work with this partner. Never invent one. */
  proofUrl?: string;
  logo?: ImageInput;
  description?: string;
  /** Network tier on the Partnerships page: 1 (featured) or 2. Omit to list the partner without a tier. */
  tier?: 1 | 2;
  /** How we worked together, e.g. "Ambassador", "KOC Partner", "Launchpad Partner". */
  role?: string;
}

export interface PartnershipInput {
  /** URL: /partnerships/<slug> */
  slug: string;
  title: string;
  summary: string;
  description?: string;
  category: PartnershipCategory;
  date?: DateInput;
  /** Partner slugs, optionally with their role. */
  partners: Array<string | { slug: string; role?: string }>;
  /** Related product slugs. */
  products?: string[];
  cover?: ImageInput;
  /** The public announcement (post, article), strongly recommended. */
  source?: { url: string; label?: string };
  /** Further link, e.g. the partner's page about it. */
  link?: string;
  featured?: boolean;
}

/** A unit of the company structure: department, studio, division… */
export interface DepartmentInput {
  slug: string;
  name: string;
  description?: string;
  focus?: string[];
  /** Slug of the team member who leads it. */
  lead?: string;
}

export interface TeamMemberInput {
  /** URL: /team/<slug> */
  slug: string;
  name: string;
  /** Another name the person is known by, shown on their profile page. */
  alsoKnownAs?: string;
  /**
   * The @id their own website uses for them in its structured data, so search
   * engines read both sites as one person. Default: /team/<slug>#person.
   */
  personId?: string;
  /** Other public profiles, for structured data only (not shown on the page). */
  profiles?: string[];
  position: string;
  /** Department slug (company structure). */
  department?: string;
  leadership?: boolean;
  /** Former team members are listed separately. */
  former?: boolean;
  /** One or two sentences, used in cards and as the profile description. */
  shortBio?: string;
  /** Two to four short paragraphs (Markdown). Written or approved by the person. */
  bio?: string;
  responsibilities?: string[];
  /** Topics the person works on, shown as "Focus areas". */
  focusAreas?: string[];
  photo?: ImageInput;
  links?: { linkedin?: string; x?: string; telegram?: string; github?: string; website?: string };
  joined?: DateInput;
  /** Give the person their own profile page (default true). */
  profilePage?: boolean;
}

export interface MilestoneInput {
  title: string;
  date: DateInput;
  description?: string;
  kind?: MilestoneKind;
  image?: ImageInput;
  /** Related product slug. */
  product?: string;
  /** Related partnership slug. */
  partnership?: string;
  /** Public record of the milestone (post, listing, article). */
  source?: { url: string; label?: string };
  featured?: boolean;
}

/**
 * An article in the insights hub (/insights/<slug>). Write from real work:
 * no made-up numbers, clients or quotes. Drafts (`draft: true`) render in
 * development only and never reach the live site, the sitemap or the feed.
 */
export interface InsightInput {
  /** → /insights/<slug> */
  slug: string;
  title: string;
  /** Search and card description, 140 to 155 characters. */
  description: string;
  /** Team member slug (team.ts). Shown as the byline and linked to their page. */
  author: string;
  datePublished: DateInput;
  dateModified?: DateInput;
  tags?: string[];
  /** Service page slugs this article relates to (linked at the end, and from those pages). */
  servicePages?: string[];
  /** Product slugs this article relates to. */
  products?: string[];
  /** true keeps it off the live site. */
  draft?: boolean;
  /** Markdown. Use "## " for sections (they build the table of contents); phrase them as questions where it helps. */
  body: string;
}
