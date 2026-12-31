import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PartnerTile } from "@/components/cards/content-cards";
import { ProductPoster } from "@/components/cards/product-card";
import { DIRECTION } from "@/components/sections/build-launch-grow";
import { ClosingCta } from "@/components/sections/shared-sections";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { ButtonLink, TextLink } from "@/components/ui/button";
import { FaqList } from "@/components/ui/faq-list";
import { LastUpdated } from "@/components/ui/last-updated";
import { Markdown } from "@/components/ui/markdown";
import { LinkRows } from "@/components/ui/rows";
import { Headline, PageHero } from "@/components/ui/section";
import { Split, Splits } from "@/components/ui/split";
import { Pictogram } from "@/components/visuals/pictograms";
import { getCompany, getPartners, getServicePage, getServicePages, insightsForService } from "@/lib/content/public";
import { faqJsonLd, servicePageJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { formatDate } from "@/lib/utils";

type Params = Promise<{ slug: string }>;

/** Pages are generated at build time; unknown slugs are 404s. */
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getServicePages()).map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const page = await getServicePage(slug);
  if (!page) return { title: "Service not found", robots: { index: false } };
  return pageMetadata({
    title: page.seoTitle,
    description: page.seoDescription,
    path: `/services/${page.slug}`,
    imageAlt: page.name,
  });
}

/** How many partners are shown before "See all partners". */
const PROOF_LIMIT = 12;

export default async function ServicePage({ params }: { params: Params }) {
  const { slug } = await params;
  const [page, company, allPartners] = await Promise.all([getServicePage(slug), getCompany(), getPartners()]);
  if (!page) notFound();
  const email = company.contact.contactEmail;
  const guides = insightsForService(page.slug);
  const step = DIRECTION.find((other) => other.services.includes(page.slug));

  const toc = [
    ...page.sections.map((section) => ({ id: section.id, title: section.heading })),
    ...(page.proof.length > 0 ? [{ id: "partners", title: "Partners we've worked with" }] : []),
    ...(page.products.length > 0 ? [{ id: "products", title: "Our extensions" }] : []),
    { id: "pricing", title: "Pricing" },
    { id: "faq", title: "Questions" },
    ...(guides.length > 0 ? [{ id: "guides", title: "Guides" }] : []),
  ];

  return (
    <>
      <PageHero
        breadcrumbs={[{ name: "Services", path: "/services" }, { name: page.name, path: `/services/${page.slug}` }]}
        title={<Headline text={`${page.title}.`} />}
        description={page.quickAnswer}
        aside={step ? <Pictogram kind={step.kind} className="ml-auto hidden max-w-[23rem] lg:block" /> : undefined}
      >
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/contact" size="lg">
            Discuss your project
          </ButtonLink>
          {email ? (
            <ButtonLink href={`mailto:${email}`} size="lg" variant="secondary">
              {email}
            </ButtonLink>
          ) : null}
        </div>
      </PageHero>

      <div className="tone-paper cup">
        <Splits>
          <nav aria-label="On this page" className="grid gap-x-12 gap-y-4 border-t-2 border-fg pt-6 lg:grid-cols-12 lg:pt-8">
            <p className="text-h3 lg:col-span-4">On this page</p>
            <ul className="grid content-start gap-x-10 gap-y-1 sm:grid-cols-2 lg:col-span-8">
              {toc.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`} className="inline-block py-1 text-lg underline-offset-4 hover:underline">
                    {item.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {page.audience.length > 0 ? (
            <Split id="audience" title="Who it's for">
              <ul className="grid gap-x-10 gap-y-3 text-lg sm:grid-cols-2">
                {page.audience.map((item) => (
                  <li key={item} className="flex gap-3.5">
                    <span aria-hidden className="mt-[0.55em] h-2.5 w-2.5 shrink-0 rounded-full bg-signal" />
                    {item}
                  </li>
                ))}
              </ul>
            </Split>
          ) : null}

          {page.sections.map((section) => (
            <Split key={section.id} id={section.id} title={section.heading}>
              <Markdown source={section.body} className="max-w-3xl" />
            </Split>
          ))}

          {page.proof.length > 0 ? (
            <Split id="partners" title="Partners we've worked with">
              <p className="text-lg text-fg-2">
                {page.proof.length} of our {allPartners.length} partners worked with us in this kind of role.
              </p>
              <ul className="pt-list mt-6 grid grid-cols-2 gap-x-6 gap-y-1 xl:grid-cols-3">
                {page.proof.slice(0, PROOF_LIMIT).map((partner) => (
                  <li key={partner.slug}>
                    <PartnerTile partner={partner} />
                  </li>
                ))}
              </ul>
              <p className="mt-7">
                <TextLink href="/partnerships">See all {allPartners.length} partners</TextLink>
              </p>
            </Split>
          ) : null}

          {page.products.length > 0 ? (
            <Split id="products" title="Our own extensions">
              <ul className="grid gap-x-6 gap-y-9 sm:grid-cols-2">
                {page.products.map((product) => (
                  <li key={product.slug}>
                    <ProductPoster product={product} sizes="(min-width: 1024px) 32vw, (min-width: 640px) 50vw, 92vw" />
                  </li>
                ))}
              </ul>
              <p className="mt-9">
                <TextLink href="/products">See all our products</TextLink>
              </p>
            </Split>
          ) : null}

          <Split id="pricing" title="Priced per project">
            <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
              <div>
                <h3 className="text-xl">Scoped to your goals</h3>
                <p className="mt-2.5 text-lg text-fg-2">
                  There are no fixed packages. Tell us what you are building or launching, and when, and we will price the work for your project.
                </p>
              </div>
              <div>
                <h3 className="text-xl">Results, privately</h3>
                <p className="mt-2.5 text-lg text-fg-2">
                  We don&apos;t publish campaign results, out of respect for our partners. Get in touch to talk about the work closest to yours.
                </p>
              </div>
            </div>
          </Split>

          <Split id="faq" title={`${page.name}: common questions`}>
            <FaqList faqs={page.faqs} />
          </Split>

          {guides.length > 0 ? (
            <Split id="guides" title="Guides from our team">
              <LinkRows
                flush
                rows={guides.map((post) => ({
                  href: `/insights/${post.slug}`,
                  title: post.title,
                  text: (
                    <>
                      {post.author.name}, <time dateTime={post.datePublished}>{formatDate(post.datePublished, "DAY")}</time>
                    </>
                  ),
                }))}
              />
            </Split>
          ) : null}

          {page.related.length > 0 ? (
            <Split id="related" title="Often combined with">
              <LinkRows flush rows={page.related.map((other) => ({ href: `/services/${other.slug}`, title: other.name, text: other.summary }))} />
              <LastUpdated date={page.updatedAt} className="mt-10" />
            </Split>
          ) : (
            <LastUpdated date={page.updatedAt} />
          )}
        </Splits>
      </div>

      <ClosingCta
        headline={`Ready to talk about ${page.name}?`}
        body="Tell us what you're working on. Every project is priced for its scope."
        secondary={{ href: "/services", label: "All services" }}
      />
      <PageJsonLd
        path={`/services/${page.slug}`}
        name={page.seoTitle}
        description={page.seoDescription}
        breadcrumbs={[{ name: "Services", path: "/services" }, { name: page.name, path: `/services/${page.slug}` }]}
        dateModified={page.updatedAt}
        nodes={[servicePageJsonLd(page), faqJsonLd(page.faqs, `/services/${page.slug}`)]}
      />
    </>
  );
}
