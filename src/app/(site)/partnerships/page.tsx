import type { Metadata } from "next";
import { CollaborationCard, PartnerTile } from "@/components/cards/content-cards";
import { ClosingCta, EmptyState } from "@/components/sections/shared-sections";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { Expandable } from "@/components/ui/expandable";
import { BigFacts } from "@/components/ui/fact-list";
import { LinkRows } from "@/components/ui/rows";
import { Headline, PageHero, SectionHeader } from "@/components/ui/section";
import { Split, Splits } from "@/components/ui/split";
import { StatNumber } from "@/components/ui/stat-number";
import { getCollaborations, getCompany, getCompanyFacts, getPartners, getPartnerTiers } from "@/lib/content/public";
import type { CollaborationCardDTO, PartnerDTO } from "@/lib/content/types";
import { COLLABORATION_CATEGORY_LABELS } from "@/lib/labels";
import { pageMetadata } from "@/lib/seo/metadata";
import { cn, formatDate, yearOf } from "@/lib/utils";

function pageSeo(name: string, count: number) {
  return {
    title: `${count} Web3 Partners: Exchanges & Launchpads | ${name}`,
    description: `${count} exchanges, launchpads, ecosystems and Web3 projects ${name} has worked with as ambassadors, KOC and KOL partners and campaign partners.`,
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const [company, partners] = await Promise.all([getCompany(), getPartners()]);
  return pageMetadata({
    ...pageSeo(company.name, partners.length),
    absoluteTitle: true,
    path: "/partnerships",
  });
}

function groupByYear(items: CollaborationCardDTO[]) {
  const groups = new Map<string, CollaborationCardDTO[]>();
  for (const item of items) {
    const key = item.date ? String(yearOf(item.date.date)) : "Undated";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(item);
  }
  return [...groups.entries()];
}

/** "Announcement, March 2026, with Gate and Bybit" */
function describe(item: CollaborationCardDTO) {
  return [
    COLLABORATION_CATEGORY_LABELS[item.category],
    item.date ? formatDate(item.date.date, item.date.precision, "short") : null,
    item.partners.length > 0 ? `with ${item.partners.map((p) => p.name).join(" and ")}` : null,
  ]
    .filter(Boolean)
    .join(", ");
}

/** Lists longer than this start folded. */
const FOLD = 60;

function PartnerSection({
  id,
  title,
  description,
  partners,
  tone,
  note,
}: {
  id: string;
  title: string;
  description?: string;
  partners: PartnerDTO[];
  tone: "tone-paper" | "tone-ink";
  note?: string;
}) {
  const folded = partners.length > FOLD;
  const list = (
    <ul className={cn("pt-list grid grid-cols-2 gap-x-5 md:gap-x-8 lg:grid-cols-3 xl:grid-cols-4", folded ? "gap-y-1" : "pt-list-lg gap-y-2 md:gap-y-4")}>
      {partners.map((partner) => (
        <li key={partner.slug}>
          <PartnerTile partner={partner} />
        </li>
      ))}
    </ul>
  );
  return (
    <section id={id} className={cn(tone, "cup")} aria-labelledby={`${id}-title`}>
      <div className="container-site py-section">
        <SectionHeader id={`${id}-title`} title={<Headline text={title} />} description={description} />
        <div className="mt-10 md:mt-14">
          {folded ? (
            <Expandable collapsedHeight={620} moreLabel={`Show all ${partners.length} partners`}>
              {list}
            </Expandable>
          ) : (
            list
          )}
        </div>
        {note ? <p className="mt-16 max-w-3xl text-[0.9375rem] text-fg-3">{note}</p> : null}
      </div>
    </section>
  );
}

export default async function PartnershipsPage() {
  const [collaborations, tiers, company, facts] = await Promise.all([getCollaborations(), getPartnerTiers(), getCompany(), getCompanyFacts()]);
  const { tier1, tier2, untiered } = tiers;
  const total = tier1.length + tier2.length + untiered.length;
  const featured = collaborations.filter((c) => c.featured).slice(0, 2);
  const seo = pageSeo(company.name, total);
  const groups = [
    {
      id: "tier-1",
      title: "Tier 1 partners.",
      description: "Our most active relationships: leading exchanges, ecosystems and IDO launchpads.",
      partners: tier1,
    },
    {
      id: "tier-2",
      title: "Tier 2 partners.",
      description: "Projects we've run KOC, KOL and promotional campaigns with.",
      partners: tier2,
    },
    { id: "more-partners", title: "More partners.", partners: untiered },
  ].filter((group) => group.partners.length > 0);

  return (
    <>
      <PageHero
        breadcrumbs={[{ name: "Partnerships", path: "/partnerships" }]}
        title={<Headline text="Web3 partners: exchanges, launchpads and chains." />}
        description="Exchanges, launchpads, ecosystems and Web3 projects we've worked with, as ambassadors, KOC and KOL partners, launch partners and campaign partners."
        aside={
          total > 0 ? (
            <BigFacts
              facts={[
                { term: "partners", detail: <StatNumber value={total} /> },
                ...(tier1.length > 0 ? [{ term: "of them Tier 1", detail: <StatNumber value={tier1.length} /> }] : []),
              ]}
            />
          ) : undefined
        }
      />

      {groups.map((group, index) => (
        <PartnerSection
          key={group.id}
          {...group}
          tone={index % 2 === 0 ? "tone-paper" : "tone-ink"}
          note={index === groups.length - 1 ? facts.partnersNote : undefined}
        />
      ))}

      {collaborations.length > 0 ? (
        <div className="tone-paper cup">
          {featured.length > 0 ? (
            <section className="container-site py-section pb-0" aria-labelledby="featured-collabs">
              <h2 id="featured-collabs" className="text-h2">
                <Headline text="Featured partnerships." />
              </h2>
              <ul className={cn("mt-10 grid gap-5 md:mt-14", featured.length > 1 && "lg:grid-cols-2")}>
                {featured.map((collaboration) => (
                  <li key={collaboration.id}>
                    <CollaborationCard collaboration={collaboration} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          <Splits>
            {groupByYear(collaborations).map(([year, items]) => (
              <Split key={year} id={`partnerships-${year.toLowerCase()}`} title={year}>
                <LinkRows flush rows={items.map((item) => ({ href: `/partnerships/${item.slug}`, title: item.title, text: describe(item) }))} />
              </Split>
            ))}
          </Splits>
        </div>
      ) : total === 0 ? (
        <section className="tone-paper cup">
          <div className="container-site py-section">
            <EmptyState
              title="Partnerships are on their way"
              body="Our partnerships and collaborations will be showcased here, each with a link to its original announcement. Interested in working together?"
              action={{ href: "/contact", label: "Propose a partnership" }}
            />
          </div>
        </section>
      ) : null}

      <ClosingCta
        headline="Let's grow your project together."
        body={`Talk to ${company.name} about KOC campaigns, consultancy, digital marketing and blockchain development.`}
        primary={{ href: "/contact", label: "Start a conversation" }}
        secondary={{ href: "/services", label: "Explore our services" }}
      />
      <PageJsonLd
        path="/partnerships"
        type="CollectionPage"
        name={seo.title}
        description={seo.description}
        breadcrumbs={[{ name: "Partnerships", path: "/partnerships" }]}
      />
    </>
  );
}
