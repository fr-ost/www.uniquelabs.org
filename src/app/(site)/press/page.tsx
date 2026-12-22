import type { Metadata } from "next";
import Link from "@/components/ui/link";
import { Download } from "lucide-react";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { KeyFacts } from "@/components/sections/key-facts";
import { ClosingCta } from "@/components/sections/shared-sections";
import { PageHero } from "@/components/ui/section";
import { getCompany, getCompanyFacts } from "@/lib/content/public";
import { pageMetadata } from "@/lib/seo/metadata";

function pageSeo(name: string) {
  return {
    title: "Press kit and company facts",
    description: `Press kit for ${name}: company boilerplate, key facts, leadership, logo files and brand colours, plus the email address for press questions.`,
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const company = await getCompany();
  return pageMetadata({ ...pageSeo(company.name), path: "/press" });
}

/** Files in /public/brand. Sizes are the real pixel sizes of each file. */
const LOGO_FILES = [
  { href: "/brand/logo-mark.svg", label: "Logo mark", detail: "SVG, for dark text on light backgrounds" },
  { href: "/brand/png/unique-labs-logo-dark.png", label: "Logo with wordmark, dark", detail: "PNG, 2058 × 520" },
  { href: "/brand/png/unique-labs-logo-white.png", label: "Logo with wordmark, white", detail: "PNG, 2058 × 520" },
  { href: "/brand/png/unique-labs-mark-dark.png", label: "Logo mark, dark", detail: "PNG, 2048 × 2048" },
  { href: "/brand/png/unique-labs-mark-white.png", label: "Logo mark, white", detail: "PNG, 2048 × 2048" },
  { href: "/brand/png/unique-labs-app-icon.png", label: "App icon", detail: "PNG, 1024 × 1024" },
  { href: "/brand/logo-512.png", label: "Square logo", detail: "PNG, 512 × 512" },
];

/** The brand colours, as used in the logo (public/brand/logo-mark.svg) and the site theme (globals.css). */
const BRAND_COLOURS = [
  { name: "Signal orange", hex: "#ff6b35", use: "Accent and the dot in the logo mark" },
  { name: "Ink", hex: "#0d0d10", use: "Logo on light backgrounds, dark surfaces" },
  { name: "Paper", hex: "#f5f5f7", use: "Text and logo on dark backgrounds" },
];

export default async function PressPage() {
  const [company, facts] = await Promise.all([getCompany(), getCompanyFacts()]);
  const seo = pageSeo(company.name);
  const crumbs = [{ name: "Press", path: "/press" }];
  const pressEmail = company.contact.pressEmail ?? facts.email;

  return (
    <>
      <PageHero
        breadcrumbs={crumbs}
        eyebrow="Press"
        title={
          <>
            Press kit<span className="text-signal-500">.</span>
          </>
        }
        description={`Everything you need to write about ${company.name}: the standard description, key facts, leadership and logo files.`}
      />

      <section className="container-site pt-12 md:pt-16" aria-labelledby="boilerplate-title">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <h2 id="boilerplate-title" className="text-display-sm text-ink-50">
              About {company.name}
            </h2>
            <p className="text-lede mt-5 text-ink-300">{facts.boilerplate}</p>
            <p className="mt-5 text-sm text-ink-400">You are welcome to quote this paragraph as written.</p>
          </div>
          <div className="lg:col-span-7">
            <KeyFacts facts={facts} />
          </div>
        </div>
      </section>

      {facts.leadership.length > 0 ? (
        <section className="container-site pt-16 md:pt-24" aria-labelledby="leadership-title">
          <h2 id="leadership-title" className="text-display-sm text-ink-50">
            Leadership
          </h2>
          <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {facts.leadership.map((person) => (
              <li key={person.slug} className="surface-card p-6">
                <Link href={`/team/${person.slug}`} className="font-display text-lg font-medium tracking-[-0.02em] text-ink-50 hover:text-white">
                  {person.name}
                </Link>
                <p className="mt-1 text-sm text-ink-400">{person.position}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="container-site pt-16 md:pt-24" aria-labelledby="logos-title">
        <h2 id="logos-title" className="text-display-sm text-ink-50">
          Logo files
        </h2>
        <p className="mt-4 max-w-2xl text-ink-300">
          Please use the files as they are. Do not stretch, recolour or add effects to the logo.
        </p>
        <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LOGO_FILES.map((file) => (
            <li key={file.href}>
              <a href={file.href} download className="surface-card flex items-center justify-between gap-4 p-5 transition-colors hover:border-white/20">
                <span>
                  <span className="block text-ink-100">{file.label}</span>
                  <span className="block text-sm text-ink-400">{file.detail}</span>
                </span>
                <Download aria-hidden className="h-4 w-4 shrink-0 text-ink-400" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-site pt-16 md:pt-24" aria-labelledby="colours-title">
        <h2 id="colours-title" className="text-display-sm text-ink-50">
          Brand colours
        </h2>
        <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {BRAND_COLOURS.map((colour) => (
            <li key={colour.hex} className="surface-card overflow-hidden">
              <div aria-hidden className="h-20 border-b border-white/10" style={{ backgroundColor: colour.hex }} />
              <div className="p-5">
                <p className="text-ink-100">{colour.name}</p>
                <p className="font-mono text-sm text-ink-400">{colour.hex}</p>
                <p className="mt-2 text-sm text-ink-400">{colour.use}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {pressEmail ? (
        <section className="container-site py-16 md:py-24" aria-labelledby="press-contact-title">
          <h2 id="press-contact-title" className="text-display-sm text-ink-50">
            Press contact
          </h2>
          <p className="mt-4 text-ink-300">
            For interviews, quotes or questions, email{" "}
            <a href={`mailto:${pressEmail}`} className="text-ink-100 underline decoration-signal-500/60 underline-offset-4 hover:text-white">
              {pressEmail}
            </a>
            .
          </p>
        </section>
      ) : null}

      <ClosingCta headline={company.closingHeadline} body={company.closingBody} />
      <PageJsonLd path="/press" breadcrumbs={crumbs} name={seo.title} description={seo.description} />
    </>
  );
}
