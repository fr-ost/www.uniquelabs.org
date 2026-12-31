import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PartnerTile } from "@/components/cards/content-cards";
import { ClosingCta } from "@/components/sections/shared-sections";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { ButtonLink, TextLink } from "@/components/ui/button";
import { Markdown } from "@/components/ui/markdown";
import { LinkRows } from "@/components/ui/rows";
import { PageHero } from "@/components/ui/section";
import { Split, Splits } from "@/components/ui/split";
import { getCollaboration, getCollaborations, getCompany, partnershipSlugs } from "@/lib/content/public";
import { COLLABORATION_CATEGORY_LABELS } from "@/lib/labels";
import { clampDescription, pageMetadata } from "@/lib/seo/metadata";
import { displayHost, formatDate } from "@/lib/utils";

type Params = Promise<{ slug: string }>;

/** Pages are generated at build time; unknown slugs are 404s. */
export const dynamicParams = false;

export function generateStaticParams() {
  return partnershipSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const collaboration = await getCollaboration(slug);
  if (!collaboration) return { title: "Partnership not found", robots: { index: false } };
  return pageMetadata({
    title: collaboration.title,
    description: clampDescription(collaboration.summary),
    path: `/partnerships/${collaboration.slug}`,
    type: "article",
  });
}

export default async function PartnershipPage({ params }: { params: Params }) {
  const { slug } = await params;
  const [collaboration, company] = await Promise.all([getCollaboration(slug), getCompany()]);
  if (!collaboration) notFound();
  const others = (await getCollaborations()).filter((c) => c.id !== collaboration.id).slice(0, 3);
  const crumbs = [
    { name: "Partnerships", path: "/partnerships" },
    { name: collaboration.title, path: `/partnerships/${collaboration.slug}` },
  ];

  return (
    <>
      <article>
        <PageHero breadcrumbs={crumbs} title={collaboration.title} description={collaboration.summary} media={collaboration.cover}>
          {collaboration.sourceUrl || collaboration.externalUrl ? (
            <div className="flex flex-wrap gap-3">
              {collaboration.sourceUrl ? (
                <ButtonLink href={collaboration.sourceUrl} external size="lg">
                  {collaboration.sourceLabel ?? "View original source"}
                </ButtonLink>
              ) : null}
              {collaboration.externalUrl ? (
                <ButtonLink href={collaboration.externalUrl} external size="lg" variant="secondary">
                  {displayHost(collaboration.externalUrl)}
                </ButtonLink>
              ) : null}
            </div>
          ) : null}
        </PageHero>

        <div className="tone-paper cup">
          <Splits>
            <Split id="about" title={COLLABORATION_CATEGORY_LABELS[collaboration.category]}>
              {collaboration.date ? (
                <p className="mb-4 text-fg-3">
                  <time dateTime={collaboration.date.date.slice(0, 10)}>{formatDate(collaboration.date.date, collaboration.date.precision)}</time>
                </p>
              ) : null}
              <Markdown source={collaboration.description ?? collaboration.summary} className="max-w-3xl" />
            </Split>

            {collaboration.partners.length > 0 ? (
              <Split id="partners" title={collaboration.partners.length > 1 ? "Partners" : "Partner"}>
                <ul className="pt-list pt-list-lg grid gap-x-8 gap-y-2 sm:grid-cols-2">
                  {collaboration.partners.map((partner) => (
                    <li key={partner.slug}>
                      <PartnerTile partner={partner} />
                    </li>
                  ))}
                </ul>
              </Split>
            ) : null}

            {collaboration.products.length > 0 ? (
              <Split id="products" title="Related products">
                <p className="flex flex-wrap gap-x-5 gap-y-2 text-lg">
                  {collaboration.products.map((product) => (
                    <TextLink key={product.slug} href={`/products/${product.slug}`}>
                      {product.name}
                    </TextLink>
                  ))}
                </p>
              </Split>
            ) : null}

            {others.length > 0 ? (
              <Split id="more" title="More partnerships">
                <LinkRows
                  flush
                  rows={others.map((item) => ({
                    href: `/partnerships/${item.slug}`,
                    title: item.title,
                    text: [COLLABORATION_CATEGORY_LABELS[item.category], item.date ? formatDate(item.date.date, item.date.precision, "short") : null]
                      .filter(Boolean)
                      .join(", "),
                  }))}
                />
                <p className="mt-8">
                  <TextLink href="/partnerships">All partnerships</TextLink>
                </p>
              </Split>
            ) : null}
          </Splits>
        </div>
      </article>

      <ClosingCta headline={company.closingHeadline} body={company.closingBody} />
      <PageJsonLd
        path={`/partnerships/${collaboration.slug}`}
        name={collaboration.title}
        description={clampDescription(collaboration.summary)}
        breadcrumbs={crumbs}
      />
    </>
  );
}
