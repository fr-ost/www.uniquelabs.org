import type { Metadata } from "next";
import Link from "@/components/ui/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { ProductLogo } from "@/components/cards/product-card";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { TextLink } from "@/components/ui/button";
import { Markdown } from "@/components/ui/markdown";
import { MediaImage } from "@/components/ui/media-image";
import { SocialIcon } from "@/components/visuals/social-icon";
import { getCompany, getProducts, getProductsByDeveloper, getTeamMember, teamProfileSlugs } from "@/lib/content/public";
import { personId, personJsonLd } from "@/lib/seo/json-ld";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { clampDescription, pageMetadata } from "@/lib/seo/metadata";
import { displayHost, formatDate } from "@/lib/utils";

type Params = Promise<{ slug: string }>;

/** Pages are generated at build time; unknown slugs are 404s. */
export const dynamicParams = false;

export function generateStaticParams() {
  return teamProfileSlugs().map((slug) => ({ slug }));
}

function memberSeo(member: { name: string; position: string; shortBio: string | null }, name: string) {
  return {
    title: `${member.name}, ${member.position} of ${name}`,
    description: clampDescription(
      member.shortBio ??
        `${member.name} is ${member.position} at ${name}, a Web3 growth and software company from Bangladesh. Profile, role and links to X and Telegram.`,
    ),
  };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const [member, company] = await Promise.all([getTeamMember(slug), getCompany()]);
  if (!member) return { title: "Team member not found", robots: { index: false } };
  const seo = memberSeo(member, company.name);
  return pageMetadata({
    title: seo.title,
    absoluteTitle: true,
    description: seo.description,
    path: `/team/${member.slug}`,
    type: "profile",
  });
}

export default async function TeamMemberPage({ params }: { params: Params }) {
  const { slug } = await params;
  const [member, company, developed, allProducts] = await Promise.all([
    getTeamMember(slug),
    getCompany(),
    getProductsByDeveloper(slug),
    getProducts(),
  ]);
  if (!member) notFound();

  const socials = [
    member.linkedinUrl ? { platform: "LINKEDIN" as const, label: "LinkedIn", url: member.linkedinUrl } : null,
    member.xUrl ? { platform: "X" as const, label: "X", url: member.xUrl } : null,
    member.telegramUrl ? { platform: "TELEGRAM" as const, label: "Telegram", url: member.telegramUrl } : null,
    member.githubUrl ? { platform: "GITHUB" as const, label: "GitHub", url: member.githubUrl } : null,
    member.websiteUrl ? { platform: "WEBSITE" as const, label: displayHost(member.websiteUrl), url: member.websiteUrl } : null,
  ].filter((s): s is NonNullable<typeof s> => s !== null);

  return (
    <>
      <section className="relative overflow-hidden pt-[calc(var(--header-height)+2.5rem)] pb-16 md:pb-24">
        <div aria-hidden className="grid-lines mask-fade-radial pointer-events-none absolute inset-0 opacity-50" />
        <div className="container-site relative">
          <Breadcrumbs items={[{ name: "Team", path: "/team" }, { name: member.name, path: `/team/${member.slug}` }]} />
          <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-4">
              <div className="relative mx-auto aspect-[4/5] w-full max-w-[18rem] overflow-hidden lg:mx-0 rounded-[var(--radius-panel)] border border-white/10 bg-ink-800">
                {member.photo ? (
                  <MediaImage media={member.photo} fill priority sizes="288px" />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_30%_20%,rgba(255,107,53,0.22),transparent_65%)]">
                    <div aria-hidden className="grid-lines mask-fade-radial absolute inset-0 opacity-60" />
                    <span className="relative font-display text-8xl font-medium tracking-[-0.06em] text-ink-200">
                      {member.name
                        .split(/\s+/)
                        .map((p) => p[0])
                        .slice(0, 2)
                        .join("")
                        .toUpperCase()}
                    </span>
                  </div>
                )}
              </div>
            </div>
            <div className="lg:col-span-7 lg:col-start-6 lg:pt-6">
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-eyebrow text-signal-400">
                  {member.memberType === "FORMER" ? "Former team member" : (member.group?.name ?? "Team")}
                </p>
              </div>
              <h1 className="text-display-lg mt-6 text-ink-50">{member.name}</h1>
              <p className="mt-4 font-display text-xl tracking-[-0.02em] text-ink-200 md:text-2xl">{member.position}</p>
              {member.alsoKnownAs ? <p className="mt-3 text-ink-300">Also known as {member.alsoKnownAs}</p> : null}
              {member.shortBio ? <p className="text-lede mt-6 text-ink-300">{member.shortBio}</p> : null}

              {socials.length > 0 ? (
                <ul className="mt-8 flex flex-wrap gap-2">
                  {socials.map((social) => (
                    <li key={social.url}>
                      <a
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer me"
                        className="inline-flex h-10 items-center gap-2 rounded-full border border-white/12 px-4 text-sm text-ink-200 transition-colors hover:border-white/25 hover:text-ink-50"
                      >
                        <SocialIcon platform={social.platform} className="h-4 w-4" />
                        {social.label}
                        <ArrowUpRight aria-hidden className="h-3.5 w-3.5 opacity-60" />
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}

              <dl className="mt-10 grid grid-cols-1 gap-6 border-t border-white/[0.08] pt-8 sm:grid-cols-2">
                {member.joined ? (
                  <div>
                    <dt className="text-eyebrow text-ink-400">Joined</dt>
                    <dd className="mt-2 text-ink-100">{formatDate(member.joined.date, member.joined.precision)}</dd>
                  </div>
                ) : null}
                {member.focusAreas.length > 0 ? (
                  <div className="sm:col-span-2">
                    <dt className="text-eyebrow text-ink-400">Focus areas</dt>
                    <dd className="mt-3 flex flex-wrap gap-2">
                      {member.focusAreas.map((item) => (
                        <span key={item} className="rounded-full border border-white/10 px-3 py-1 text-sm text-ink-200">
                          {item}
                        </span>
                      ))}
                    </dd>
                  </div>
                ) : null}
                {member.responsibilities.length > 0 ? (
                  <div className="sm:col-span-2">
                    <dt className="text-eyebrow text-ink-400">Responsibilities</dt>
                    <dd className="mt-3">
                      <ul className="space-y-2">
                        {member.responsibilities.map((item) => (
                          <li key={item} className="flex gap-3 text-ink-200">
                            <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-signal-500" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                ) : null}
              </dl>

              {developed.length > 0 ? (
                <section aria-labelledby="developed-title" className="mt-10 border-t border-white/[0.08] pt-8">
                  <h2 id="developed-title" className="text-eyebrow text-ink-400">
                    Products developed
                  </h2>
                  <p className="mt-3 text-ink-300">
                    {developed.length === 1
                      ? `${member.name} developed this ${company.name} product.`
                      : `${member.name} developed ${developed.length === allProducts.length ? "all " : ""}${developed.length} ${company.name} products.`}
                  </p>
                  <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {developed.map((product) => (
                      <li key={product.slug}>
                        <Link
                          href={`/products/${product.slug}`}
                          className="group flex h-full items-center gap-3 rounded-[var(--radius-card)] border border-white/[0.08] p-3 transition-colors hover:border-white/20"
                        >
                          <ProductLogo logo={product.logo} name={product.name} accent={product.accentColor} size="sm" />
                          <span className="min-w-0">
                            <span className="block text-sm font-medium text-ink-50">{product.name}</span>
                            {product.tagline ? <span className="mt-0.5 line-clamp-2 block text-xs text-ink-400">{product.tagline}</span> : null}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {member.bio ? <Markdown source={member.bio} className="mt-10" /> : null}
              <div className="mt-12">
                <TextLink href="/team">Back to the team</TextLink>
              </div>
            </div>
          </div>
        </div>
      </section>
      <PageJsonLd
        path={`/team/${member.slug}`}
        type="ProfilePage"
        name={memberSeo(member, company.name).title}
        description={memberSeo(member, company.name).description}
        breadcrumbs={[{ name: "Team", path: "/team" }, { name: member.name, path: `/team/${member.slug}` }]}
        mainEntity={personId(member.slug)}
        nodes={[personJsonLd(member)]}
      />
    </>
  );
}
