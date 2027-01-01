import type { Metadata } from "next";
import { ProductPoster } from "@/components/cards/product-card";
import { DIRECTION } from "@/components/sections/build-launch-grow";
import { ClosingCta } from "@/components/sections/shared-sections";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { TextLink } from "@/components/ui/button";
import { Markdown } from "@/components/ui/markdown";
import { LinkRows } from "@/components/ui/rows";
import { Headline, PageHero, SectionHeader } from "@/components/ui/section";
import { Pictogram } from "@/components/visuals/pictograms";
import { getCapabilities, getCompany, getFeaturedProducts, getServicePages } from "@/lib/content/public";
import { servicesJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

function servicesSeo(name: string) {
  return {
    title: "Web3 Marketing, KOC & Blockchain Services",
    description: `${name} services: crypto KOC and KOL campaigns, Web3 consultancy, digital marketing, blockchain development and Chrome extension builds.`,
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const company = await getCompany();
  return pageMetadata({ ...servicesSeo(company.name), path: "/services" });
}

export default async function ServicesPage() {
  const [company, capabilities, products, servicePages] = await Promise.all([
    getCompany(),
    getCapabilities(),
    getFeaturedProducts(3),
    getServicePages(),
  ]);

  return (
    <>
      <PageHero
        breadcrumbs={[{ name: "Services", path: "/services" }]}
        title={<Headline text="Web3 marketing and development services." />}
        description={`${company.whatWeDoIntro} From our office in ${[company.contact.address?.city, company.contact.country].filter(Boolean).join(", ")}, we work with projects worldwide.`}
      />

      {/* The three steps, each with the services that belong to it. */}
      <div className="tone-paper cup">
        <div className="container-site py-section space-y-[clamp(5rem,3rem+8vw,10rem)]">
          {DIRECTION.map((step) => (
            <section key={step.kind} id={step.kind} aria-labelledby={`${step.kind}-title`} className="grid gap-x-12 gap-y-8 lg:grid-cols-12">
              <div className="w-[min(15rem,60%)] lg:col-span-4 lg:w-auto">
                <Pictogram kind={step.kind} />
              </div>
              <div className="lg:col-span-7 lg:col-start-6">
                <h2 id={`${step.kind}-title`} className="text-h1">
                  {step.label}
                </h2>
                <p className="text-lede mt-5 max-w-xl text-fg-2">
                  <span className="font-semibold text-fg">{step.title}.</span> {step.body}
                </p>
                <LinkRows
                  className="mt-9 lg:mt-12"
                  rows={step.services.flatMap((slug) => {
                    const page = servicePages.find((other) => other.slug === slug);
                    return page ? [{ href: `/services/${slug}`, title: page.name, text: page.summary }] : [];
                  })}
                />
              </div>
            </section>
          ))}
        </div>
      </div>

      {company.approach ? (
        <section className="tone-ink cup" aria-labelledby="how-title">
          <div className="container-site py-section grid gap-x-12 gap-y-8 lg:grid-cols-12">
            <h2 id="how-title" className="text-h2 lg:col-span-5">
              <Headline text="Our approach." />
            </h2>
            <Markdown source={company.approach} className="text-[clamp(1.1875rem,1rem+0.7vw,1.625rem)] leading-normal lg:col-span-7" />
          </div>
        </section>
      ) : null}

      <div className="tone-paper cup">
        {capabilities.length > 0 ? (
          <section className="container-site py-section" aria-labelledby="focus-title">
            <h2 id="focus-title" className="text-h2 max-w-[16ch]">
              <Headline text="What you can ask us for." />
            </h2>
            <ul className="mt-12 grid gap-x-8 gap-y-12 md:mt-16 md:grid-cols-2 lg:grid-cols-3 lg:gap-y-16">
              {capabilities.map((capability, i) => (
                <li key={capability.id} id={capability.slug} className="ruled flex flex-col items-start pt-6" style={{ "--turn": i % 3 } as React.CSSProperties}>
                  <h3 className="text-h3">{capability.title}</h3>
                  <p className="mt-3 text-lg font-medium">{capability.summary}</p>
                  {capability.description ? <p className="mt-3 text-fg-2">{capability.description}</p> : null}
                  {capability.page ? (
                    <p className="mt-5">
                      <TextLink href={`/services/${capability.page.slug}`}>More about {capability.page.name}</TextLink>
                    </p>
                  ) : null}
                  {/* The six services with a page of their own show our products there. */}
                  {!capability.page && capability.products.length > 0 ? (
                    <p className="mt-5 flex flex-wrap gap-x-4 gap-y-1.5">
                      {capability.products.map((product) => (
                        <TextLink key={product.slug} href={`/products/${product.slug}`}>
                          {product.name}
                        </TextLink>
                      ))}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {products.length > 0 ? (
          <section className="container-site py-section pt-0" aria-labelledby="wwd-products">
            <SectionHeader
              id="wwd-products"
              title={<Headline text="Our own products." />}
              action={<TextLink href="/products">All products</TextLink>}
            />
            <ul className="mt-12 grid gap-x-6 gap-y-10 md:mt-16 md:grid-cols-3">
              {products.map((product) => (
                <li key={product.id}>
                  <ProductPoster product={product} sizes="(min-width: 768px) 33vw, 92vw" />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      <ClosingCta headline={company.closingHeadline} body={company.closingBody} secondary={{ href: "/partnerships", label: "See our partners" }} />
      <PageJsonLd
        path="/services"
        type="CollectionPage"
        name={servicesSeo(company.name).title}
        description={servicesSeo(company.name).description}
        breadcrumbs={[{ name: "Services", path: "/services" }]}
        nodes={[servicesJsonLd(servicePages)]}
      />
    </>
  );
}
