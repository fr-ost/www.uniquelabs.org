import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TeamCard } from "@/components/cards/content-cards";
import { ProductPoster } from "@/components/cards/product-card";
import { ClosingCta } from "@/components/sections/shared-sections";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { TextLink } from "@/components/ui/button";
import { Markdown } from "@/components/ui/markdown";
import { MediaImage } from "@/components/ui/media-image";
import { Headline, SectionHeader } from "@/components/ui/section";
import { Split, Splits } from "@/components/ui/split";
import { SocialIcon } from "@/components/visuals/social-icon";
import { getCompany, getProducts, getProductsByDeveloper, getTeam, getTeamMember, teamProfileSlugs } from "@/lib/content/public";
import { personId, personJsonLd } from "@/lib/seo/json-ld";
import { clampDescription, pageMetadata } from "@/lib/seo/metadata";
import { displayHost, formatDate, initials } from "@/lib/utils";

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
  const [member, company, developed, allProducts, team] = await Promise.all([
    getTeamMember(slug),
    getCompany(),
    getProductsByDeveloper(slug),
    getProducts(),
    getTeam(),
  ]);
  if (!member) notFound();
  const crumbs = [
    { name: "Team", path: "/team" },
    { name: member.name, path: `/team/${member.slug}` },
  ];
  const colleagues = team.leadership.filter((other) => other.slug !== member.slug);
  const facts = Boolean(member.bio || member.joined || member.focusAreas.length > 0 || member.responsibilities.length > 0);

  const socials = [
    member.linkedinUrl ? { platform: "LINKEDIN" as const, label: "LinkedIn", url: member.linkedinUrl } : null,
    member.xUrl ? { platform: "X" as const, label: "X", url: member.xUrl } : null,
    member.telegramUrl ? { platform: "TELEGRAM" as const, label: "Telegram", url: member.telegramUrl } : null,
    member.githubUrl ? { platform: "GITHUB" as const, label: "GitHub", url: member.githubUrl } : null,
    member.websiteUrl ? { platform: "WEBSITE" as const, label: displayHost(member.websiteUrl), url: member.websiteUrl } : null,
  ].filter((s): s is NonNullable<typeof s> => s !== null);

  return (
    <>
      <section className="tone-ink cup">
        <div className="container-site pt-[calc(var(--header-height)+1.75rem)] pb-[clamp(3.5rem,2rem+5vw,7rem)]">
          <Breadcrumbs items={crumbs} />
          <div className="mt-[clamp(2.25rem,1rem+4vw,4.5rem)] grid gap-x-12 gap-y-10 md:grid-cols-12 md:items-end">
            {/* The portrait stands in the "U" of the logo. */}
            <div className="md:order-last md:col-span-5 lg:col-span-4">
              <div className="u-shape w-[min(19rem,72vw)] bg-signal px-4 pb-4 [--u:1.16] md:ml-auto md:w-full md:max-w-[25rem] md:px-5 md:pb-5">
                <div className="portrait h-full w-full [aspect-ratio:auto]">
                  {member.photo ? (
                    <MediaImage media={member.photo} fill priority sizes="(min-width: 768px) 360px, 60vw" />
                  ) : (
                    <span aria-hidden className="absolute inset-0 flex items-center justify-center font-display text-8xl font-semibold text-ink">
                      {initials(member.name)}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="md:col-span-7 lg:col-span-8">
              {member.memberType === "FORMER" ? <p className="mb-3 text-fg-2">Former team member</p> : null}
              <h1 className="text-h1 max-w-[12ch]">{member.name}</h1>
              <p className="text-h3 mt-5 text-fg-2">{member.position}</p>
              {member.alsoKnownAs ? <p className="mt-3 text-fg-3">Also known as {member.alsoKnownAs}</p> : null}
              {member.shortBio ? <p className="text-lede mt-6 max-w-2xl text-fg-2">{member.shortBio}</p> : null}
              {socials.length > 0 ? (
                <ul className="mt-8 flex flex-wrap gap-2.5">
                  {socials.map((social) => (
                    <li key={social.url}>
                      <a href={social.url} target="_blank" rel="noopener noreferrer me" className="btn btn-secondary px-5">
                        <SocialIcon platform={social.platform} className="h-[1.125rem] w-[1.125rem]" />
                        {social.label}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <div className="tone-paper cup">
        {facts ? (
          <Splits className={developed.length > 0 || colleagues.length > 0 ? "pb-0" : undefined}>
            {member.bio || member.joined ? (
              <Split id="about" title={`About ${member.name}`}>
                {member.joined ? <p className="mb-4 text-fg-2">Joined {formatDate(member.joined.date, member.joined.precision)}</p> : null}
                {member.bio ? <Markdown source={member.bio} className="max-w-3xl" /> : null}
              </Split>
            ) : null}
            {member.focusAreas.length > 0 ? (
              <Split id="focus-areas" title="Focus areas">
                <p className="max-w-3xl text-lg text-fg-2">{member.focusAreas.join(", ")}</p>
              </Split>
            ) : null}
            {member.responsibilities.length > 0 ? (
              <Split id="responsibilities" title="Responsibilities">
                <ul className="space-y-3 text-lg">
                  {member.responsibilities.map((item) => (
                    <li key={item} className="flex gap-3.5">
                      <span aria-hidden className="mt-[0.55em] h-2.5 w-2.5 shrink-0 rounded-full bg-signal" />
                      {item}
                    </li>
                  ))}
                </ul>
              </Split>
            ) : null}
          </Splits>
        ) : null}

        {developed.length > 0 ? (
          <section className="container-site py-section" aria-labelledby="developed-title">
            <SectionHeader
              id="developed-title"
              title={<Headline text="Products developed." />}
              description={
                developed.length === 1
                  ? `${member.name} developed this ${company.name} product.`
                  : `${member.name} developed ${developed.length === allProducts.length ? "all " : ""}${developed.length} ${company.name} products.`
              }
            />
            <ul className="swipe mt-10 grid gap-x-5 gap-y-10 [--swipe:80vw] sm:grid-cols-2 md:mt-14 md:gap-x-6 lg:grid-cols-3">
              {developed.map((product) => (
                <li key={product.slug}>
                  <ProductPoster product={product} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {colleagues.length > 0 ? (
          <section className={developed.length > 0 ? "container-site py-section pt-0" : "container-site py-section"} aria-labelledby="colleagues-title">
            <SectionHeader id="colleagues-title" title={<Headline text="The rest of the team." />} action={<TextLink href="/team">Back to the team</TextLink>} />
            <ul className="swipe mt-10 grid gap-x-5 gap-y-10 [--swipe:44vw] sm:grid-cols-4 md:mt-14">
              {colleagues.map((other) => (
                <li key={other.id}>
                  <TeamCard member={other} sizes="(min-width: 640px) 25vw, 60vw" />
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <p className="container-site pb-20">
            <TextLink href="/team">Back to the team</TextLink>
          </p>
        )}
      </div>

      <ClosingCta headline={company.closingHeadline} body={company.closingBody} />
      <PageJsonLd
        path={`/team/${member.slug}`}
        type="ProfilePage"
        name={memberSeo(member, company.name).title}
        description={memberSeo(member, company.name).description}
        breadcrumbs={crumbs}
        mainEntity={personId(member.slug)}
        nodes={[personJsonLd(member)]}
      />
    </>
  );
}
