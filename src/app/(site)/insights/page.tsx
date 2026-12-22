import type { Metadata } from "next";
import Link from "@/components/ui/link";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { ClosingCta, EmptyState } from "@/components/sections/shared-sections";
import { PageHero } from "@/components/ui/section";
import { getCompany, getInsights, publishedInsights } from "@/lib/content/public";
import { pageMetadata } from "@/lib/seo/metadata";
import { formatDate } from "@/lib/utils";

function pageSeo(name: string) {
  return {
    title: "Insights on Web3 marketing and growth",
    description: `Practical guides from ${name} on KOL and KOC marketing, token launches, community growth on X and the Chrome extensions we build.`,
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const company = await getCompany();
  return pageMetadata({
    ...pageSeo(company.name),
    path: "/insights",
    feed: true,
    // Kept out of search results until the first post is published.
    noIndex: publishedInsights().length === 0,
  });
}

export default async function InsightsPage() {
  const [posts, company] = await Promise.all([getInsights(), getCompany()]);
  const seo = pageSeo(company.name);
  return (
    <>
      <PageHero
        breadcrumbs={[{ name: "Insights", path: "/insights" }]}
        eyebrow="Insights"
        title={
          <>
            Notes from the work<span className="text-signal-500">.</span>
          </>
        }
        description="Plain, practical guides on Web3 marketing, token launches and growing on X, written by the people who do the work."
      />

      <section className="container-site py-16 md:py-24" aria-label="Articles">
        {posts.length === 0 ? (
          <EmptyState
            title="Our first articles are on their way"
            body="Guides on KOL and KOC marketing, token launches and growth on X will appear here."
            action={{ href: "/services", label: "Explore our services" }}
          />
        ) : (
          <ul className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
            {posts.map((post) => (
              <li key={post.slug}>
                <article className="grid grid-cols-1 gap-3 py-8 md:grid-cols-12 md:gap-8">
                  <div className="text-sm text-ink-400 md:col-span-3">
                    <time dateTime={post.datePublished}>{formatDate(post.datePublished, "DAY")}</time>
                    <span aria-hidden> · </span>
                    {post.readingMinutes} min read
                    {post.draft ? <span className="ml-2 text-signal-400">Draft</span> : null}
                  </div>
                  <div className="md:col-span-9">
                    <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-ink-50">
                      <Link href={`/insights/${post.slug}`} className="hover:text-white">
                        {post.title}
                      </Link>
                    </h2>
                    <p className="mt-3 max-w-3xl text-ink-300">{post.description}</p>
                    <p className="mt-3 text-sm text-ink-400">By {post.author.name}</p>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ClosingCta headline={company.closingHeadline} body={company.closingBody} />
      <PageJsonLd path="/insights" type="CollectionPage" breadcrumbs={[{ name: "Insights", path: "/insights" }]} name={seo.title} description={seo.description} />
    </>
  );
}
