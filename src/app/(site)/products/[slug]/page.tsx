import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductLogo, ProductPoster } from "@/components/cards/product-card";
import { Screenshots } from "@/components/sections/screenshots";
import { ClosingCta } from "@/components/sections/shared-sections";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { StageBadge } from "@/components/ui/badges";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ButtonLink, TextLink } from "@/components/ui/button";
import { FactList } from "@/components/ui/fact-list";
import { FaqList } from "@/components/ui/faq-list";
import { LastUpdated } from "@/components/ui/last-updated";
import { Markdown } from "@/components/ui/markdown";
import { Headline, HeroMedia, SectionHeader } from "@/components/ui/section";
import { Split, Splits } from "@/components/ui/split";
import { getCompany, getProduct, getProducts, productSlugs } from "@/lib/content/public";
import type { ProductDetailDTO } from "@/lib/content/types";
import { PLATFORM_LABELS, PRICING_LABELS } from "@/lib/labels";
import { faqJsonLd, productJsonLd } from "@/lib/seo/json-ld";
import { clampDescription, pageMetadata } from "@/lib/seo/metadata";
import { formatDate } from "@/lib/utils";

type Params = Promise<{ slug: string }>;

/** The developer's name, linking to their profile when they have one. */
function DeveloperName({ developer }: { developer: NonNullable<ProductDetailDTO["developer"]> }) {
  return developer.hasProfilePage ? <TextLink href={`/team/${developer.slug}`}>{developer.name}</TextLink> : developer.name;
}

/** The product's own website and its store page. */
function GetIt({ product, first }: { product: ProductDetailDTO; first: "website" | "store" }) {
  const website = product.websiteUrl ? { href: product.websiteUrl, label: "Product Page" } : null;
  const store = product.primaryCtaUrl ? { href: product.primaryCtaUrl, label: product.primaryCtaLabel ?? "Get it" } : null;
  const links = (first === "website" ? [website, store] : [store, website]).filter((link) => link !== null);
  return (
    <div className="flex flex-wrap gap-3">
      {links.map((link, index) => (
        <ButtonLink key={link.href} href={link.href} external size="lg" variant={index === 0 ? "primary" : "secondary"}>
          {link.label}
        </ButtonLink>
      ))}
    </div>
  );
}

/** Pages are generated at build time; unknown slugs are 404s. */
export const dynamicParams = false;

export function generateStaticParams() {
  return productSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product not found", robots: { index: false } };
  return pageMetadata({
    title: product.seoTitle ?? product.name,
    description: clampDescription(product.seoDescription ?? product.summary),
    path: `/products/${product.slug}`,
    imageAlt: product.name,
    // Private products are not offered publicly: kept out of search results and the sitemap.
    noIndex: product.isPrivate,
  });
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const [product, company] = await Promise.all([getProduct(slug), getCompany()]);
  if (!product) notFound();

  const others = (await getProducts()).filter((p) => p.id !== product.id).slice(0, 3);
  const visual = product.cover ?? product.images[0]?.media ?? null;
  const hasLinks = Boolean(product.websiteUrl || product.primaryCtaUrl);
  // The two buttons already open the website and the store page.
  const otherLinks = product.links.filter((link) => link.url !== product.websiteUrl && link.url !== product.primaryCtaUrl);

  const meta = [
    ...(product.category ? [{ term: "Category", detail: product.category.name }] : []),
    ...(product.platforms.length ? [{ term: "Platform", detail: product.platforms.map((p) => PLATFORM_LABELS[p]).join(", ") }] : []),
    ...(product.pricing !== "UNSPECIFIED" ? [{ term: "Pricing", detail: PRICING_LABELS[product.pricing] }] : []),
    ...(product.release ? [{ term: "Released", detail: formatDate(product.release.date, product.release.precision) }] : []),
    ...(product.developer
      ? [
          {
            term: "Developed by",
            detail: (
              <>
                <DeveloperName developer={product.developer} />, {product.developer.position} of {company.name}
              </>
            ),
          },
        ]
      : []),
  ];

  return (
    <>
      <section className="tone-ink cup">
        <div className="container-site pt-[calc(var(--header-height)+1.75rem)] pb-[clamp(3rem,2rem+4vw,5.5rem)]">
          <Breadcrumbs items={[{ name: "Products", path: "/products" }, { name: product.name, path: `/products/${product.slug}` }]} />
          <div className="mt-[clamp(2.25rem,1rem+4vw,4.5rem)] grid gap-x-12 gap-y-7 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-5">
                <ProductLogo logo={product.logo} name={product.name} size="lg" />
                <StageBadge stage={product.stage} />
              </div>
              <h1 className="text-h1 mt-7">{product.name}</h1>
              {product.tagline ? <p className="text-h3 mt-4 text-fg-2">{product.tagline}</p> : null}
            </div>
            <div className="lg:col-span-5 lg:pb-1.5">
              <p className="text-lede max-w-xl text-fg-2">{product.summary}</p>
              {hasLinks ? (
                <div className="mt-7">
                  <GetIt product={product} first="website" />
                </div>
              ) : null}
            </div>
          </div>
          {visual ? <HeroMedia media={visual} color={product.accentColor} /> : null}
        </div>
      </section>

      <div className="tone-paper cup">
        <Splits>
          <Split id="what-is" title={`What is ${product.name}?`}>
            {product.whatIs ? <p className="text-[clamp(1.1875rem,1.05rem+0.5vw,1.5rem)] leading-normal">{product.whatIs}</p> : null}
            {product.description ? <Markdown source={product.description} className="mt-7 max-w-3xl" /> : null}
            {meta.length > 0 ? <FactList facts={meta} className="mt-10 border-t border-line pt-4" /> : null}
          </Split>

          {product.features.length > 0 ? (
            <Split id="features" title="Key features">
              <ul className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
                {product.features.map((feature) => (
                  <li key={feature.id}>
                    <h3 className="text-xl">{feature.title}</h3>
                    {feature.description ? <p className="mt-2 text-lg text-fg-2">{feature.description}</p> : null}
                  </li>
                ))}
              </ul>
            </Split>
          ) : null}

          {product.images.length > 0 ? (
            <section id="screenshots" aria-labelledby="screens-title" className="border-t-2 border-fg pt-6 lg:pt-8">
              <h2 id="screens-title" className="text-h3">
                Screenshots
              </h2>
              <div className="mt-8">
                <Screenshots images={product.images} name={product.name} />
              </div>
            </section>
          ) : null}

          {product.audience ? (
            <Split id="audience" title="Who it's for">
              <p className="max-w-3xl text-lg text-fg-2">{product.audience}</p>
            </Split>
          ) : null}

          {product.privacy || product.privacyUrl ? (
            <Split id="privacy" title="Privacy">
              {product.privacy ? <p className="max-w-3xl text-lg text-fg-2">{product.privacy}</p> : null}
              {product.privacyUrl ? (
                <p className="mt-5">
                  <TextLink href={product.privacyUrl} external>
                    Read the {product.name} privacy policy
                  </TextLink>
                </p>
              ) : null}
            </Split>
          ) : null}

          {product.faqs.length > 0 ? (
            <Split id="faq" title={`${product.name}: questions and answers`}>
              <FaqList faqs={product.faqs} />
            </Split>
          ) : null}

          {hasLinks || otherLinks.length > 0 ? (
            <Split id="get" title={`Get ${product.name}`}>
              <GetIt product={product} first="store" />
              {otherLinks.length > 0 ? (
                <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2.5">
                  {otherLinks.map((link) => (
                    <li key={link.id}>
                      <TextLink href={link.url} external>
                        {link.kind === "WEBSITE" ? "Product Page" : link.kind === "STORE_LISTING" ? "Chrome Web Store" : link.label}
                      </TextLink>
                    </li>
                  ))}
                </ul>
              ) : null}
            </Split>
          ) : null}

          {product.milestones.length > 0 ? (
            <Split id="milestones" title="Milestones">
              <FactList
                className="text-lg"
                facts={product.milestones.map((milestone) => ({ term: formatDate(milestone.date, milestone.precision), detail: milestone.title }))}
              />
              <p className="mt-6">
                <TextLink href="/journey">Our journey</TextLink>
              </p>
            </Split>
          ) : null}

          <Split id="built-by" title={product.developer ? `Developed by ${product.developer.name}` : `Built by ${company.name}`}>
            <p className="max-w-3xl text-lg text-fg-2">
              {product.developer ? (
                <>
                  {product.name} was developed by <DeveloperName developer={product.developer} />, our {product.developer.position}, and is published
                  by {company.name}.
                </>
              ) : (
                <>
                  {product.name} is made by the {company.name} team.
                </>
              )}{" "}
              We build Chrome extensions for clients too: <TextLink href="/services/chrome-extension-development">Chrome extension development</TextLink>.
            </p>
            {[
              { label: "Projects", items: product.projects, base: "/projects/" },
              { label: "Partnerships", items: product.collaborations, base: "/partnerships/" },
              { label: "Related focus areas", items: product.capabilities, base: "/services#" },
            ].map((group) =>
              group.items.length > 0 ? (
                <p key={group.label} className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-lg">
                  <span className="text-fg-2">{group.label}:</span>
                  {group.items.map((item) => (
                    <TextLink key={item.slug} href={`${group.base}${item.slug}`}>
                      {item.title}
                    </TextLink>
                  ))}
                </p>
              ) : null,
            )}
            <LastUpdated date={product.updatedAt} className="mt-8" />
          </Split>
        </Splits>

        {others.length > 0 ? (
          <section className="container-site py-section pt-0" aria-labelledby="more-title">
            <SectionHeader
              id="more-title"
              title={<Headline text={`More from ${company.name}.`} />}
              action={<TextLink href="/products">All products</TextLink>}
            />
            <ul className="mt-10 grid gap-x-6 gap-y-10 md:mt-14 md:grid-cols-3">
              {others.map((other) => (
                <li key={other.id}>
                  <ProductPoster product={other} sizes="(min-width: 768px) 33vw, 92vw" />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      <ClosingCta headline={company.closingHeadline} body={company.closingBody} />
      <PageJsonLd
        path={`/products/${product.slug}`}
        name={product.seoTitle ?? product.name}
        description={clampDescription(product.seoDescription ?? product.summary)}
        breadcrumbs={[{ name: "Products", path: "/products" }, { name: product.name, path: `/products/${product.slug}` }]}
        dateModified={product.updatedAt}
        nodes={[productJsonLd(product), ...(product.faqs.length > 0 ? [faqJsonLd(product.faqs, `/products/${product.slug}`)] : [])]}
      />
    </>
  );
}
