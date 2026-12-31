import type { Metadata } from "next";
import { KeyFacts } from "@/components/sections/key-facts";
import { ClosingCta } from "@/components/sections/shared-sections";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { TextLink } from "@/components/ui/button";
import { FactList } from "@/components/ui/fact-list";
import { Icon } from "@/components/ui/icons";
import { MediaImage } from "@/components/ui/media-image";
import { Headline, PageHero } from "@/components/ui/section";
import { Split, Splits } from "@/components/ui/split";
import { getCompany, getCompanyFacts } from "@/lib/content/public";
import { pageMetadata } from "@/lib/seo/metadata";
import { cn } from "@/lib/utils";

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

const ON_WHITE = "bg-card";
const ON_INK = "bg-ink";

interface LogoFile {
  href: string;
  label: string;
  detail: string;
  /** The real size in pixels. */
  width: number;
  height: number;
  /** How wide the preview is drawn in its tile. */
  size: string;
  on: string;
  /** Takes the full width. One file does, so that the other six fill their rows. */
  wide?: true;
}

/** Files in /public/brand. */
const LOGO_FILES: LogoFile[] = [
  { href: "/brand/png/unique-labs-logo-dark.png", label: "Logo with wordmark, dark", detail: "PNG, 2058 × 520", width: 2058, height: 520, size: "w-[62%]", on: ON_WHITE, wide: true },
  { href: "/brand/png/unique-labs-logo-white.png", label: "Logo with wordmark, white", detail: "PNG, 2058 × 520", width: 2058, height: 520, size: "w-[74%]", on: ON_INK },
  { href: "/brand/logo-mark.svg", label: "Logo mark", detail: "SVG, for dark text on light backgrounds", width: 40, height: 40, size: "w-[41%]", on: ON_WHITE },
  { href: "/brand/png/unique-labs-mark-dark.png", label: "Logo mark, dark", detail: "PNG, 2048 × 2048", width: 2048, height: 2048, size: "w-[41%]", on: ON_WHITE },
  { href: "/brand/png/unique-labs-mark-white.png", label: "Logo mark, white", detail: "PNG, 2048 × 2048", width: 2048, height: 2048, size: "w-[41%]", on: ON_INK },
  { href: "/brand/png/unique-labs-app-icon.png", label: "App icon", detail: "PNG, 1024 × 1024", width: 1024, height: 1024, size: "w-[37%]", on: ON_WHITE },
  { href: "/brand/logo-512.png", label: "Square logo", detail: "PNG, 512 × 512", width: 512, height: 512, size: "w-[37%]", on: ON_WHITE },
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
        title={<Headline text="Press kit." />}
        description={`Everything you need to write about ${company.name}: the standard description, key facts, leadership and logo files.`}
      />

      <div className="tone-paper cup">
        <Splits>
          <Split id="boilerplate" title={`About ${company.name}`}>
            <p className="max-w-3xl text-[clamp(1.1875rem,1.05rem+0.5vw,1.5rem)] leading-normal">{facts.boilerplate}</p>
            <p className="mt-5 text-fg-3">You are welcome to quote this paragraph as written.</p>
          </Split>

          <Split id="facts" title="Key facts">
            <KeyFacts facts={facts} />
          </Split>

          {facts.leadership.length > 0 ? (
            <Split id="leadership" title="Leadership">
              <FactList
                className="text-lg"
                facts={facts.leadership.map((person) => ({
                  term: person.name,
                  detail: <TextLink href={`/team/${person.slug}`}>{person.position}</TextLink>,
                }))}
              />
            </Split>
          ) : null}

          <Split id="logos" title="Logo files">
            <p className="max-w-2xl text-lg text-fg-2">Please use the files as they are. Do not stretch, recolour or add effects to the logo.</p>
            <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 xl:grid-cols-3">
              {LOGO_FILES.map((file) => (
                <li key={file.href} className={file.wide && "col-span-full"}>
                  <a href={file.href} download className="group block">
                    <span
                      className={cn(
                        "flex items-center justify-center overflow-hidden rounded-[var(--radius-tile)]",
                        file.wide ? "aspect-[2/1] sm:aspect-[3/1]" : "aspect-[3/2]",
                        file.on,
                      )}
                    >
                      <MediaImage
                        media={{ url: file.href, alt: "", width: file.width, height: file.height, mimeType: file.href.endsWith(".svg") ? "image/svg+xml" : "image/png" }}
                        sizes={file.wide ? "(min-width: 1024px) 580px, 60vw" : "(min-width: 640px) 280px, 40vw"}
                        className={cn("transition-transform duration-500 ease-out-expo group-hover:scale-105", file.size)}
                      />
                    </span>
                    <span className="mt-4 flex items-start justify-between gap-4">
                      <span>
                        <span className="block font-semibold">{file.label}</span>
                        <span className="block text-[0.9375rem] text-fg-3">{file.detail}</span>
                      </span>
                      <Icon name="download" className="mt-0.5 h-5 w-5 shrink-0" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </Split>

          <Split id="colours" title="Brand colours">
            <ul className="grid gap-x-5 gap-y-9 sm:grid-cols-3">
              {BRAND_COLOURS.map((colour) => (
                <li key={colour.hex} className="flex items-center gap-5 sm:block">
                  <span
                    aria-hidden
                    className="block aspect-square w-24 shrink-0 rounded-full border border-line sm:w-full sm:max-w-[13rem]"
                    style={{ backgroundColor: colour.hex }}
                  />
                  <div className="sm:mt-5">
                    <p className="font-semibold">
                      {colour.name} <span className="tabular ml-1 font-normal text-fg-2">{colour.hex}</span>
                    </p>
                    <p className="mt-0.5 text-[0.9375rem] text-fg-3">{colour.use}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Split>

          {pressEmail ? (
            <Split id="press-contact" title="Press contact">
              <p className="text-lg text-fg-2">
                For interviews, quotes or questions, email{" "}
                <a href={`mailto:${pressEmail}`} className="link">
                  {pressEmail}
                </a>
                .
              </p>
            </Split>
          ) : null}
        </Splits>
      </div>

      <ClosingCta headline={company.closingHeadline} body={company.closingBody} />
      <PageJsonLd path="/press" breadcrumbs={crumbs} name={seo.title} description={seo.description} />
    </>
  );
}
