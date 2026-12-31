import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClosingCta } from "@/components/sections/shared-sections";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { TextLink } from "@/components/ui/button";
import { FactList } from "@/components/ui/fact-list";
import { Markdown } from "@/components/ui/markdown";
import { PageHero } from "@/components/ui/section";
import { getCompany, getInsight, insightSlugs } from "@/lib/content/public";
import { articleJsonLd } from "@/lib/seo/json-ld";
import { clampDescription, pageMetadata } from "@/lib/seo/metadata";
import { formatDate } from "@/lib/utils";

type Params = Promise<{ slug: string }>;

/** Pages are generated at build time; unknown slugs are 404s. */
export const dynamicParams = false;

export function generateStaticParams() {
  return insightSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getInsight(slug);
  if (!post) return { title: "Article not found", robots: { index: false } };
  return pageMetadata({
    title: post.title,
    absoluteTitle: post.title.length > 46,
    description: clampDescription(post.description),
    path: `/insights/${post.slug}`,
    type: "article",
    feed: true,
    publishedTime: post.datePublished,
    modifiedTime: post.dateModified,
    // Drafts only exist in development; keep them out of search either way.
    noIndex: post.draft,
  });
}

/** Posts with at least this many sections get a table of contents. */
const TOC_MIN_SECTIONS = 4;

export default async function InsightPage({ params }: { params: Params }) {
  const { slug } = await params;
  const [post, company] = await Promise.all([getInsight(slug), getCompany()]);
  if (!post) notFound();
  const path = `/insights/${post.slug}`;
  const authorPath = post.author.hasProfilePage ? `/team/${post.author.slug}` : null;
  const crumbs = [
    { name: "Insights", path: "/insights" },
    { name: post.title, path },
  ];

  return (
    <>
      <article>
        <PageHero
          breadcrumbs={crumbs}
          title={post.title}
          description={post.description}
          aside={
            <FactList
              facts={[
                {
                  term: "Written by",
                  detail: (
                    <>
                      {authorPath ? <TextLink href={authorPath}>{post.author.name}</TextLink> : post.author.name}
                      {post.author.position ? `, ${post.author.position}` : null}
                    </>
                  ),
                },
                { term: "Published", detail: <time dateTime={post.datePublished}>{formatDate(post.datePublished, "DAY")}</time> },
                ...(post.dateModified !== post.datePublished
                  ? [{ term: "Last updated", detail: <time dateTime={post.dateModified}>{formatDate(post.dateModified, "DAY")}</time> }]
                  : []),
                { term: "Reading time", detail: `${post.readingMinutes} min` },
              ]}
            />
          }
        />

        <div className="tone-paper cup">
          <div className="container-site py-section grid gap-x-12 gap-y-10 lg:grid-cols-12">
            {post.toc.length >= TOC_MIN_SECTIONS ? (
              <aside className="hidden lg:col-span-4 lg:block">
                <nav aria-label="On this page" className="sticky top-[calc(var(--header-height)+2.5rem)]">
                  <p className="font-semibold">On this page</p>
                  <ol className="mt-3">
                    {post.toc.map((item) => (
                      <li key={item.id}>
                        <a href={`#${item.id}`} className="block max-w-[34ch] py-1.5 text-fg-2 underline-offset-4 hover:text-fg hover:underline">
                          {item.heading}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              </aside>
            ) : null}

            <div className="min-w-0 max-w-3xl lg:col-span-8 lg:col-start-5">
              {post.draft ? (
                <p className="mb-10 rounded-[var(--radius-tile)] bg-signal p-5 font-medium text-ink">
                  Draft: this article is not published and is visible in development only.
                </p>
              ) : null}
              <Markdown source={post.body} headingIds />

              {post.servicePages.length > 0 || post.products.length > 0 ? (
                <section aria-labelledby="related-title" className="mt-16 border-t-2 border-fg pt-6">
                  <h2 id="related-title" className="text-h3">
                    Related from {company.name}
                  </h2>
                  <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2.5 text-lg">
                    {post.servicePages.map((service) => (
                      <li key={service.slug}>
                        <TextLink href={`/services/${service.slug}`}>{service.name}</TextLink>
                      </li>
                    ))}
                    {post.products.map((product) => (
                      <li key={product.slug}>
                        <TextLink href={`/products/${product.slug}`}>{product.name}</TextLink>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              <p className="mt-12">
                <TextLink href="/insights">All insights</TextLink>
              </p>
            </div>
          </div>
        </div>
      </article>

      <ClosingCta headline={company.closingHeadline} body={company.closingBody} />
      <PageJsonLd
        path={path}
        name={post.title}
        description={clampDescription(post.description)}
        breadcrumbs={crumbs}
        datePublished={post.datePublished}
        dateModified={post.dateModified}
        nodes={[
          articleJsonLd({
            type: "BlogPosting",
            path,
            headline: post.title,
            description: clampDescription(post.description),
            datePublished: post.datePublished,
            dateModified: post.dateModified,
            authorPath,
            authorName: post.author.name,
            keywords: post.tags,
            about: post.servicePages.map((s) => s.name),
          }),
        ]}
      />
    </>
  );
}
