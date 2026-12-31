import type { Metadata } from "next";
import { ClosingCta, EmptyState } from "@/components/sections/shared-sections";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { LinkRows } from "@/components/ui/rows";
import { Headline, PageHero } from "@/components/ui/section";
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
        title={<Headline text="Notes from the work." />}
        description="Plain, practical guides on Web3 marketing, token launches and growing on X, written by the people who do the work."
      />

      <section className="tone-paper cup" aria-label="Articles">
        <div className="container-site py-section">
          {posts.length === 0 ? (
            <EmptyState
              title="Our first articles are on their way"
              body="Guides on KOL and KOC marketing, token launches and growth on X will appear here."
              action={{ href: "/services", label: "Explore our services" }}
            />
          ) : (
            <LinkRows
              heading="h2"
              rows={posts.map((post) => ({
                href: `/insights/${post.slug}`,
                title: post.draft ? `${post.title} (draft)` : post.title,
                text: (
                  <>
                    <p>{post.description}</p>
                    <p className="mt-2 text-[0.9375rem] text-fg-3">
                      {post.author.name}, <time dateTime={post.datePublished}>{formatDate(post.datePublished, "DAY")}</time>, {post.readingMinutes} min read
                    </p>
                  </>
                ),
              }))}
            />
          )}
        </div>
      </section>

      <ClosingCta headline={company.closingHeadline} body={company.closingBody} />
      <PageJsonLd path="/insights" type="CollectionPage" breadcrumbs={[{ name: "Insights", path: "/insights" }]} name={seo.title} description={seo.description} />
    </>
  );
}
