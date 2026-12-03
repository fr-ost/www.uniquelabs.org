import type { Metadata } from "next";
import { company } from "@/content";
import { siteUrl } from "@/lib/env";

/** "@handle" from the company X profile URL, or null when there is none. */
function xHandle(): string | null {
  const url = company.social.x;
  const handle = url ? url.replace(/^https?:\/\/(www\.)?(x|twitter)\.com\//i, "").replace(/[/?#].*$/, "") : "";
  return handle ? `@${handle}` : null;
}

/** The share image a page uses (also its primaryImageOfPage in structured data). */
export function ogImagePath(path: string): string {
  const canonical = path === "/" ? "/" : path.replace(/\/+$/, "");
  return `/og${canonical === "/" ? "/home" : canonical}`;
}

export interface PageSeoInput {
  title?: string;
  /** When true the title is used verbatim (no " | Unique Labs" template). */
  absoluteTitle?: boolean;
  description: string;
  path: string;
  /** Path of an OG image route or media URL (absolute or root-relative). */
  image?: string | null;
  imageAlt?: string;
  type?: "website" | "article" | "profile";
  noIndex?: boolean;
  /** Adds the insights RSS feed as <link rel="alternate">. */
  feed?: boolean;
  /** Article dates (YYYY-MM-DD) for Open Graph. */
  publishedTime?: string | null;
  modifiedTime?: string | null;
}

/** Page-specific metadata with canonical URL, Open Graph and X/Twitter cards. */
export function pageMetadata(input: PageSeoInput): Metadata {
  const canonical = input.path === "/" ? "/" : input.path.replace(/\/+$/, "");
  const image = input.image ?? ogImagePath(canonical);
  const site = xHandle();
  const title = input.title
    ? input.absoluteTitle
      ? { absolute: input.title }
      : input.title
    : undefined;
  return {
    ...(title ? { title } : {}),
    description: input.description,
    alternates: {
      canonical,
      ...(input.feed ? { types: { "application/rss+xml": [{ url: "/insights/feed.xml", title: `${company.name} insights` }] } } : {}),
    },
    openGraph: {
      type: input.type ?? "website",
      siteName: company.name,
      locale: "en_US",
      url: canonical,
      ...(input.title ? { title: input.title } : {}),
      description: input.description,
      images: [{ url: image, width: 1200, height: 630, alt: input.imageAlt ?? input.title ?? "Unique Labs" }],
      ...(input.publishedTime ? { publishedTime: input.publishedTime } : {}),
      ...(input.modifiedTime ? { modifiedTime: input.modifiedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      ...(site ? { site, creator: site } : {}),
      ...(input.title ? { title: input.title } : {}),
      description: input.description,
      images: [image],
    },
    ...(input.noIndex ? { robots: { index: false, follow: true } } : {}),
  };
}

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${siteUrl()}${path.startsWith("/") ? "" : "/"}${path}`;
}

export function clampDescription(text: string, max = 158): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 80 ? lastSpace : cut.length).trimEnd()}…`;
}
