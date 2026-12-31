import type { Metadata } from "next";
import { ProductCard } from "@/components/cards/product-card";
import { ProductDirectory } from "@/components/sections/product-directory";
import { ClosingCta, EmptyState } from "@/components/sections/shared-sections";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { Headline, PageHero } from "@/components/ui/section";
import { getCompany, getProductCategories, getProductPlatforms, getProducts } from "@/lib/content/public";
import { PLATFORM_LABELS, RELEASE_STAGE_LABELS } from "@/lib/labels";
import { productListJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

function productsSeo(name: string) {
  return {
    title: "Free Chrome Extensions for X, PDF & More",
    description: `Chrome extensions built in-house by ${name}: UnfollowX Pro, GrowX, Unique PDF, FrameShot, Twofold, Rowlio, ScoreX, XAICG and UniqueFarm.`,
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const company = await getCompany();
  return pageMetadata({ ...productsSeo(company.name), path: "/products" });
}

export default async function ProductsPage() {
  const [products, categories, platforms, company] = await Promise.all([
    getProducts(),
    getProductCategories(),
    getProductPlatforms(),
    getCompany(),
  ]);
  const stages = [...new Set(products.map((p) => p.stage))];

  return (
    <>
      <PageHero
        breadcrumbs={[{ name: "Products", path: "/products" }]}
        title={<Headline text="Chrome extensions, built in-house." />}
        description={`Software we build in-house at ${company.name}: Chrome extensions for X (Twitter), PDFs, screen capture, security and web data.`}
      />

      <section className="tone-paper cup" aria-label="Product directory">
        <div className="container-site py-section pt-[clamp(3rem,2rem+4vw,5rem)]">
          <h2 className="sr-only">All products</h2>
          {products.length === 0 ? (
            <EmptyState
              title="No products published yet"
              body="Products appear here as soon as they are released. In the meantime, see what we focus on."
              action={{ href: "/services", label: "Our services" }}
            />
          ) : (
            <ProductDirectory
              categories={categories.map((c) => ({ value: c.slug, label: c.name }))}
              platforms={platforms.map((p) => ({ value: p, label: PLATFORM_LABELS[p] }))}
              stages={stages.map((s) => ({ value: s, label: RELEASE_STAGE_LABELS[s] }))}
              empty={
                <EmptyState
                  className="mt-14"
                  title="No products match these filters"
                  body="Try a different combination, or clear the filters to see everything."
                  action={{ href: "/products", label: "Clear filters" }}
                />
              }
              items={products.map((product, index) => ({
                slug: product.slug,
                category: product.category?.slug ?? null,
                platforms: product.platforms,
                stage: product.stage,
                node: (
                  <li key={product.id}>
                    <ProductCard product={product} priority={index < 2} />
                  </li>
                ),
              }))}
            />
          )}
        </div>
      </section>

      <ClosingCta
        headline="Have an idea for a useful tool?"
        body="We'd like to hear about the problems you want solved."
        secondary={{ href: "/services", label: "Our services" }}
      />
      <PageJsonLd
        path="/products"
        type="CollectionPage"
        name={productsSeo(company.name).title}
        description={productsSeo(company.name).description}
        breadcrumbs={[{ name: "Products", path: "/products" }]}
        nodes={[productListJsonLd(products.filter((p) => p.stage !== "PRIVATE"))]}
      />
    </>
  );
}
