import type { Metadata } from "next";
import { CollaborationCard, TeamCard } from "@/components/cards/content-cards";
import { ProductPoster } from "@/components/cards/product-card";
import { ProjectCard } from "@/components/cards/project-card";
import { BuildLaunchGrow } from "@/components/sections/build-launch-grow";
import { HomeHero } from "@/components/sections/home-hero";
import { JourneyPreview } from "@/components/sections/journey-preview";
import { ClosingCta, PrinciplesSection } from "@/components/sections/shared-sections";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { ButtonLink, TextLink } from "@/components/ui/button";
import { PartnerLogo } from "@/components/ui/partner-logo";
import { Headline, SectionHeader } from "@/components/ui/section";
import { StatNumber } from "@/components/ui/stat-number";
import {
  getCompany,
  getCompanyFacts,
  getFeaturedCollaborations,
  getFeaturedProducts,
  getFeaturedProjects,
  getHomeCoins,
  getPartnerTiers,
  getPrinciples,
  getRecentMilestones,
  getSettings,
  getTeamPreview,
} from "@/lib/content/public";
import type { PartnerDTO, ProductCardDTO } from "@/lib/content/types";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return pageMetadata({
    title: settings.seoTitleDefault,
    absoluteTitle: true,
    description: settings.seoDescription,
    path: "/",
  });
}

/** Every Tier 1 partner by name, set like one large paragraph. */
function PartnerWall({ partners }: { partners: PartnerDTO[] }) {
  return (
    <ul className="pw">
      {partners.map((partner) => {
        const content = (
          <>
            {partner.logo ? <PartnerLogo logo={partner.logo} alt="" /> : null}
            {partner.name}
          </>
        );
        return (
          <li key={partner.slug}>
            {partner.xHandle ? (
              <a href={`https://x.com/${partner.xHandle}`} target="_blank" rel="noopener noreferrer">
                {content}
              </a>
            ) : (
              content
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Two large banners, then the others in rows of three. */
function ProductWall({ products }: { products: ProductCardDTO[] }) {
  return (
    <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-6 lg:gap-y-14">
      {products.map((product, index) => (
        <li key={product.id} className={index < 2 ? "rise lg:col-span-3" : "rise lg:col-span-2"}>
          <ProductPoster
            product={product}
            sizes={index < 2 ? "(min-width: 640px) 50vw, 92vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 92vw"}
          />
        </li>
      ))}
    </ul>
  );
}

export default async function HomePage() {
  const [company, principles, products, projects, collaborations, coins, partnerTiers, milestones, team, settings, facts] = await Promise.all([
    getCompany(),
    getPrinciples(),
    getFeaturedProducts(5),
    getFeaturedProjects(2),
    getFeaturedCollaborations(3),
    getHomeCoins(),
    getPartnerTiers(),
    getRecentMilestones(4),
    getTeamPreview(5),
    getSettings(),
    getCompanyFacts(),
  ]);
  // Every figure below is counted from the content files, nothing is typed in by hand.
  const figures = [
    { label: "partners in total", value: facts.counts.partners },
    { label: "Tier 1 partners", value: partnerTiers.tier1.length },
    { label: "Tier 2 partners", value: partnerTiers.tier2.length },
  ].filter((figure) => figure.value > 0);

  return (
    <>
      <HomeHero company={company} coins={coins} partnerCount={facts.counts.partners} />

      <section className="tone-paper cup" aria-labelledby="services-title">
        <div className="container-site py-section">
          <SectionHeader
            id="services-title"
            title={<Headline text="What we do." />}
            description={company.whatWeDoIntro}
            action={<TextLink href="/services">All services</TextLink>}
          />
          <div className="mt-12 md:mt-20">
            <BuildLaunchGrow />
          </div>
        </div>
      </section>

      {partnerTiers.tier1.length > 0 ? (
        <section className="tone-ink cup" aria-labelledby="partners-title">
          <div className="container-site py-section">
            <SectionHeader
              id="partners-title"
              title={<Headline text="Trusted across Web3." />}
              description="Exchanges, launchpads and ecosystems we've worked with, as ambassadors, KOC and KOL partners and campaign partners."
            />
            <div className="mt-12 md:mt-16">
              <PartnerWall partners={partnerTiers.tier1} />
            </div>
            <div className="mt-14 flex flex-wrap items-end justify-between gap-x-12 gap-y-8 md:mt-20">
              <dl className="grid grid-cols-3 gap-x-6 sm:gap-x-12">
                {figures.map((figure) => (
                  <div key={figure.label} className="flex flex-col-reverse">
                    <dt className="mt-1 text-fg-2">{figure.label}</dt>
                    <dd className="text-h2">
                      <StatNumber value={figure.value} />
                    </dd>
                  </div>
                ))}
              </dl>
              <ButtonLink href="/partnerships" size="lg">
                See every partner
              </ButtonLink>
            </div>
            <p className="mt-10 max-w-3xl text-[0.9375rem] text-fg-3">{facts.partnersNote}</p>
          </div>
        </section>
      ) : null}

      <div className="tone-paper cup">
        {products.length > 0 ? (
          <section className="container-site py-section" aria-labelledby="products-title">
            <SectionHeader
              id="products-title"
              title={<Headline text="Software we build in-house." />}
              description="Our own products: Chrome extensions built by the Unique Labs team."
              action={<TextLink href="/products">View all {facts.counts.products} products</TextLink>}
            />
            <div className="mt-12 md:mt-16">
              <ProductWall products={products} />
            </div>
          </section>
        ) : null}

        {projects.length > 0 ? (
          <section className="container-site py-section pt-8 md:pt-0" aria-labelledby="projects-title">
            <SectionHeader
              id="projects-title"
              title={<Headline text="Selected work." />}
              description="Projects we have designed, built and shipped."
              action={<TextLink href="/projects">All projects</TextLink>}
            />
            <ul className="mt-12 grid gap-x-6 gap-y-10 md:mt-16 md:grid-cols-2">
              {projects.map((project) => (
                <li key={project.id}>
                  <ProjectCard project={project} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {collaborations.length > 0 ? (
          <section className="container-site py-section pt-8 md:pt-0" aria-labelledby="collaborations-title">
            <SectionHeader
              id="collaborations-title"
              title={<Headline text="Partnerships and collaborations." />}
              description="The organisations and people we work with, each partnership linked to its original source."
              action={<TextLink href="/partnerships">All partnerships</TextLink>}
            />
            <ul className="mt-12 grid gap-6 md:mt-16 md:grid-cols-2 lg:grid-cols-3">
              {collaborations.map((collaboration) => (
                <li key={collaboration.id}>
                  <CollaborationCard collaboration={collaboration} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <PrinciplesSection principles={principles} intro={company.philosophyIntro} className="pt-8 md:pt-0" />
      </div>

      {milestones.length > 0 ? (
        <section className="tone-ink cup" aria-labelledby="story-title">
          <div className="container-site py-section">
            <SectionHeader
              id="story-title"
              title={<Headline text={company.introHeading ?? `About ${company.name}.`} />}
              description={company.introBody ?? company.shortDescription}
              action={<TextLink href="/journey">See the full timeline</TextLink>}
            />
            <div className="mt-14">
              <JourneyPreview milestones={milestones} />
            </div>
          </div>
        </section>
      ) : null}

      {team.length > 0 ? (
        <section className="tone-paper cup" aria-labelledby="team-title">
          <div className="container-site py-section">
            <SectionHeader
              id="team-title"
              title={<Headline text={`The people behind ${company.name}.`} />}
              action={<TextLink href="/team">Meet the team</TextLink>}
            />
            <ul className="swipe mt-12 grid gap-x-5 gap-y-10 [--swipe:39vw] sm:grid-cols-3 md:mt-16 lg:grid-cols-5">
              {team.map((member) => (
                <li key={member.id}>
                  <TeamCard member={member} sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 60vw" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <ClosingCta headline={company.closingHeadline} body={company.closingBody} />
      <PageJsonLd path="/" name={settings.seoTitleDefault} description={settings.seoDescription} organization="full" />
    </>
  );
}
