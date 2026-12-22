import type { Metadata } from "next";
import Link from "@/components/ui/link";
import { notFound } from "next/navigation";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { ClosingCta } from "@/components/sections/shared-sections";
import { TextLink } from "@/components/ui/button";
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
          eyebrow="Insights"
          title={post.title}
          description={post.description}
          aside={
            <dl className="surface-card grid grid-cols-1 gap-5 p-6 text-sm">
              <div>
                <dt className="text-eyebrow text-ink-400">Written by</dt>
                <dd className="mt-2 text-ink-100">
                  {authorPath ? (
                    <Link href={authorPath} className="underline decoration-signal-500/60 underline-offset-4 hover:text-white">
                      {post.author.name}
                    </Link>
                  ) : (
                    post.author.name
                  )}
                  {post.author.position ? <span className="block text-ink-400">{post.author.position}</span> : null}
                </dd>
              </div>
              <div>
                <dt className="text-eyebrow text-ink-400">Published</dt>
                <dd className="mt-2 text-ink-100">
                  <time dateTime={post.datePublished}>{formatDate(post.datePublished, "DAY")}</time>
                </dd>
              </div>
              {post.dateModified !== post.datePublished ? (
                <div>
                  <dt className="text-eyebrow text-ink-400">Last updated</dt>
                  <dd className="mt-2 text-ink-100">
                    <time dateTime={post.dateModified}>{formatDate(post.dateModified, "DAY")}</time>
                  </dd>
                </div>
              ) : null}
              <div>
                <dt className="text-eyebrow text-ink-400">Reading time</dt>
                <dd className="mt-2 text-ink-100">{post.readingMinutes} min</dd>
              </div>
            </dl>
          }
        />

        <div className="container-site grid grid-cols-1 gap-10 py-14 md:py-20 lg:grid-cols-12">
          {post.toc.length >= TOC_MIN_SECTIONS ? (
            <aside className="hidden lg:col-span-3 lg:block">
              <nav aria-label="On this page" className="sticky top-[calc(var(--header-height)+2.5rem)]">
                <p className="text-eyebrow text-ink-400">On this page</p>
                <ol className="mt-5 space-y-3 border-l border-white/[0.08]">
                  {post.toc.map((item) => (
                    <li key={item.id}>
                      <a href={`#${item.id}`} className="-ml-px block border-l border-transparent pl-4 text-sm text-ink-400 transition-colors hover:border-signal-500 hover:text-ink-50">
                        {item.heading}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </aside>
          ) : null}

          <div className="lg:col-span-8 lg:col-start-5">
            {post.draft ? (
              <p className="mb-10 rounded-[var(--radius-card)] border border-signal-500/40 p-4 text-sm text-signal-400">
                Draft: this article is not published and is visible in development only.
              </p>
            ) : null}
            <Markdown source={post.body} headingIds className="text-lg" />

            {post.servicePages.length > 0 || post.products.length > 0 ? (
              <section aria-labelledby="related-title" className="mt-16 border-t border-white/[0.07] pt-10">
                <h2 id="related-title" className="text-display-sm text-ink-50">
                  Related from {company.name}
                </h2>
                <ul className="mt-6 flex flex-col gap-3">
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

            <p className="mt-12 text-ink-300">
              <TextLink href="/insights">All insights</TextLink>
            </p>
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
