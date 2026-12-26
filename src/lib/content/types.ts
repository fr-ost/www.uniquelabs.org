import type {
  CollaborationCategory,
  DatePrecision,
  LinkKind,
  MilestoneKind,
  Platform,
  PricingModel,
  ProjectStatus,
  ReleaseStage,
  SocialPlatform,
  TeamMemberType,
} from "@/lib/content/enums";

/**
 * Normalised shapes the pages render. They are built from the content files
 * in src/content by src/lib/content/public.ts, edit the content files, not
 * these types, to change what the site says.
 */

export interface MediaDTO {
  id: string;
  url: string;
  width: number | null;
  height: number | null;
  alt: string;
  mimeType: string;
}

export interface DatedValue {
  date: string;
  precision: DatePrecision;
}

export interface CompanyDTO {
  name: string;
  legalName: string | null;
  tagline: string | null;
  shortDescription: string;
  heroEyebrow: string | null;
  heroHeadline: string;
  heroDescription: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  introHeading: string | null;
  introBody: string | null;
  whoWeAre: string | null;
  whyWeExist: string | null;
  mission: string | null;
  vision: string | null;
  philosophyIntro: string | null;
  approach: string | null;
  longTermDirection: string | null;
  whatWeDoIntro: string | null;
  structureIntro: string | null;
  closingHeadline: string | null;
  closingBody: string | null;
  founded: DatedValue | null;
  logo: MediaDTO | null;
  contact: {
    intro: string | null;
    contactEmail: string | null;
    businessEmail: string | null;
    partnershipEmail: string | null;
    generalEmail: string | null;
    pressEmail: string | null;
    country: string | null;
    address: {
      line1: string;
      line2: string | null;
      city: string | null;
      region: string | null;
      postalCode: string | null;
      country: string | null;
    } | null;
  };
}

/**
 * The company facts every page, the structured data, llms.txt and the press
 * page read. Built in one place (getCompanyFacts) from the content files.
 */
export interface CompanyFactsDTO {
  name: string;
  alternateName: string | null;
  url: string;
  logoUrl: string;
  /** One sentence: what the company does. */
  description: string;
  /** Tells search engines which "Unique Labs" this is. */
  disambiguatingDescription: string;
  /** The standard "About Unique Labs" paragraph. */
  boilerplate: string;
  foundingYear: string | null;
  email: string | null;
  address: CompanyDTO["contact"]["address"];
  /** "Dhaka, Bangladesh" */
  location: string | null;
  /** One line: street, area, city, postcode, country. */
  addressLine: string | null;
  founders: Array<{ name: string; position: string; slug: string }>;
  leadership: Array<{ name: string; position: string; slug: string }>;
  /** Non-empty official profiles, in display order. */
  social: SocialLinkDTO[];
  counts: { partners: number; tier1Partners: number; products: number; services: number };
  /** ISO date the partner list was last updated. */
  partnersUpdated: string;
  /** The ownership note shown under partner grids. */
  partnersNote: string;
  services: Array<{ slug: string; name: string; summary: string }>;
  products: Array<{ slug: string; name: string; tagline: string | null }>;
  /** Slugs of products that are private (not indexed, not promoted). */
  privateProducts: string[];
}

export interface SettingsDTO {
  seoTitleDefault: string;
  seoTitleTemplate: string;
  seoDescription: string;
  allowIndexing: boolean;
  googleSiteVerification: string | null;
  bingSiteVerification: string | null;
  ogImage: MediaDTO | null;
  privacyPolicy: string;
  privacyUpdatedAt: string | null;
  termsOfUse: string;
  termsUpdatedAt: string | null;
}

export interface CategoryDTO {
  slug: string;
  name: string;
  description: string | null;
}

export interface ProductCardDTO {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  summary: string;
  category: CategoryDTO | null;
  platforms: Platform[];
  stage: ReleaseStage;
  websiteUrl: string | null;
  primaryCtaUrl: string | null;
  primaryCtaLabel: string | null;
  logo: MediaDTO | null;
  cover: MediaDTO | null;
  featured: boolean;
  accentColor: string | null;
}

export interface ProductDetailDTO extends ProductCardDTO {
  description: string | null;
  audience: string | null;
  pricing: PricingModel;
  release: DatedValue | null;
  features: Array<{ id: string; title: string; description: string | null }>;
  images: Array<{ id: string; caption: string | null; media: MediaDTO }>;
  links: Array<{ id: string; kind: LinkKind; label: string; url: string }>;
  milestones: Array<{ slug: string; title: string; date: string; precision: DatePrecision }>;
  collaborations: Array<{ slug: string; title: string }>;
  projects: Array<{ slug: string; title: string }>;
  capabilities: Array<{ slug: string; title: string }>;
  seoTitle: string | null;
  seoDescription: string | null;
  whatIs: string | null;
  privacy: string | null;
  privacyUrl: string | null;
  faqs: Array<{ question: string; answer: string }>;
  /** The team member who developed it. */
  developer: { slug: string; name: string; position: string; hasProfilePage: boolean } | null;
  /** YYYY-MM-DD */
  updatedAt: string | null;
  /** Private products are not indexed, listed in the sitemap or promoted. */
  isPrivate: boolean;
}

export interface PartnerDTO {
  slug: string;
  name: string;
  websiteUrl: string | null;
  xHandle: string | null;
  logo: MediaDTO | null;
  description: string | null;
  tier: 1 | 2 | null;
  role: string | null;
  /** Public proof of the campaign, when we have one. */
  proofUrl: string | null;
}

export interface CollaborationCardDTO {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: CollaborationCategory;
  date: DatedValue | null;
  featured: boolean;
  sourceUrl: string | null;
  sourceLabel: string | null;
  cover: MediaDTO | null;
  partners: Array<PartnerDTO & { role: string | null }>;
}

export interface CollaborationDetailDTO extends CollaborationCardDTO {
  description: string | null;
  externalUrl: string | null;
  products: Array<{ slug: string; name: string }>;
}

export interface ProjectCardDTO {
  id: string;
  slug: string;
  title: string;
  summary: string;
  client: string | null;
  status: ProjectStatus;
  date: DatedValue | null;
  services: string[];
  cover: MediaDTO | null;
  featured: boolean;
  accentColor: string | null;
}

export interface ProjectDetailDTO extends ProjectCardDTO {
  description: string | null;
  outcome: string | null;
  images: Array<{ id: string; caption: string | null; media: MediaDTO }>;
  links: Array<{ id: string; kind: LinkKind; label: string; url: string }>;
  products: Array<{ slug: string; name: string }>;
  partners: PartnerDTO[];
  published: boolean;
  problem: string | null;
  approach: string | null;
  results: Array<{ text: string; sourceUrl: string | null }>;
  servicePages: Array<{ slug: string; name: string }>;
  updatedAt: string | null;
}

export interface TeamMemberDTO {
  id: string;
  slug: string;
  name: string;
  alsoKnownAs: string | null;
  /** Other public profiles, for structured data only. */
  profiles: string[];
  position: string;
  shortBio: string | null;
  bio: string | null;
  responsibilities: string[];
  focusAreas: string[];
  photo: MediaDTO | null;
  linkedinUrl: string | null;
  xUrl: string | null;
  telegramUrl: string | null;
  githubUrl: string | null;
  websiteUrl: string | null;
  joined: DatedValue | null;
  memberType: TeamMemberType;
  isLeadership: boolean;
  hasProfilePage: boolean;
  group: { slug: string; name: string; description: string | null } | null;
}

export interface TeamGroupDTO {
  slug: string;
  name: string;
  description: string | null;
  members: TeamMemberDTO[];
}

/** A unit in the company structure (department, studio, division…). */
export interface DepartmentDTO {
  slug: string;
  name: string;
  description: string | null;
  focus: string[];
  lead: { slug: string; name: string; position: string; hasProfilePage: boolean } | null;
  memberCount: number;
}

export interface MilestoneDTO {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  date: string;
  precision: DatePrecision;
  kind: MilestoneKind;
  image: MediaDTO | null;
  product: { slug: string; name: string } | null;
  collaboration: { slug: string; title: string } | null;
  sourceUrl: string | null;
  sourceLabel: string | null;
  featured: boolean;
}

export interface CapabilityDTO {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string | null;
  icon: string;
  featured: boolean;
  products: Array<{ slug: string; name: string }>;
  /** The service's own page, when it has one. */
  page: { slug: string; name: string } | null;
}

export interface ServicePageDTO {
  slug: string;
  name: string;
  title: string;
  summary: string;
  quickAnswer: string;
  icon: string;
  audience: string[];
  sections: Array<{ id: string; heading: string; body: string }>;
  /** Partners whose role matches the page, Tier 1 first. */
  proof: PartnerDTO[];
  products: ProductCardDTO[];
  faqs: Array<{ question: string; answer: string }>;
  related: Array<{ slug: string; name: string; summary: string; icon: string }>;
  seoTitle: string;
  seoDescription: string;
  /** YYYY-MM-DD */
  updatedAt: string | null;
}

export interface PrincipleDTO {
  id: string;
  title: string;
  description: string;
}

export interface SocialLinkDTO {
  id: string;
  platform: SocialPlatform;
  label: string;
  url: string;
}

export interface InsightCardDTO {
  slug: string;
  title: string;
  description: string;
  author: { slug: string; name: string; position: string | null; hasProfilePage: boolean };
  /** YYYY-MM-DD */
  datePublished: string;
  /** YYYY-MM-DD */
  dateModified: string;
  tags: string[];
  draft: boolean;
  readingMinutes: number;
}

export interface InsightDetailDTO extends InsightCardDTO {
  body: string;
  toc: Array<{ id: string; heading: string }>;
  servicePages: Array<{ slug: string; name: string }>;
  products: Array<{ slug: string; name: string }>;
}
