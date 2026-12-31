import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PartnerTile } from "@/components/cards/content-cards";
import { ProjectStatus } from "@/components/cards/project-card";
import { Screenshots } from "@/components/sections/screenshots";
import { ClosingCta } from "@/components/sections/shared-sections";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { ButtonLink, TextLink } from "@/components/ui/button";
import { FactList } from "@/components/ui/fact-list";
import { LastUpdated } from "@/components/ui/last-updated";
import { Markdown } from "@/components/ui/markdown";
import { LinkRows } from "@/components/ui/rows";
import { PageHero } from "@/components/ui/section";
import { Split, Splits } from "@/components/ui/split";
import { getCompany, getProject, getProjects, projectSlugs } from "@/lib/content/public";
import { articleJsonLd } from "@/lib/seo/json-ld";
import { clampDescription, pageMetadata } from "@/lib/seo/metadata";
import { formatDate } from "@/lib/utils";

type Params = Promise<{ slug: string }>;

/** Pages are generated at build time; unknown slugs are 404s. */
export const dynamicParams = false;

export function generateStaticParams() {
  return projectSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return { title: "Project not found", robots: { index: false } };
  return pageMetadata({
    title: project.title,
    description: clampDescription(project.summary),
    path: `/projects/${project.slug}`,
    type: "article",
    // Drafts only exist in development; keep them out of search either way.
    noIndex: !project.published,
  });
}

export default async function ProjectPage({ params }: { params: Params }) {
  const { slug } = await params;
  const [project, company] = await Promise.all([getProject(slug), getCompany()]);
  if (!project) notFound();
  const others = (await getProjects()).filter((p) => p.id !== project.id).slice(0, 3);
  const path = `/projects/${project.slug}`;
  const published = project.date?.date.slice(0, 10) ?? null;
  const crumbs = [
    { name: "Projects", path: "/projects" },
    { name: project.title, path },
  ];

  return (
    <>
      <article>
        <PageHero breadcrumbs={crumbs} title={project.title} description={project.summary} media={project.cover}>
          {project.links.length > 0 ? (
            <div className="flex flex-wrap gap-3">
              {project.links.map((link, index) => (
                <ButtonLink key={link.id} href={link.url} external size="lg" variant={index === 0 ? "primary" : "secondary"}>
                  {link.label}
                </ButtonLink>
              ))}
            </div>
          ) : null}
        </PageHero>

        <div className="tone-paper cup">
          <Splits>
            {!project.published ? (
              <p className="rounded-[var(--radius-tile)] bg-signal p-5 font-medium text-ink">
                Draft: this case study is not published and is visible in development only.
              </p>
            ) : null}

            <Split id="overview" title="Overview">
              <Markdown source={project.description ?? project.summary} className="max-w-3xl" />
              <FactList
                className="mt-10 border-t border-line pt-4"
                facts={[
                  { term: "Status", detail: <ProjectStatus status={project.status} /> },
                  ...(project.client ? [{ term: "Client", detail: project.client }] : []),
                  ...(project.date ? [{ term: "Date", detail: formatDate(project.date.date, project.date.precision) }] : []),
                  ...(project.services.length > 0 ? [{ term: "Services", detail: project.services.join(", ") }] : []),
                ]}
              />
            </Split>

            {project.problem ? (
              <Split id="problem" title="The problem">
                <Markdown source={project.problem} className="max-w-3xl" />
              </Split>
            ) : null}
            {project.approach ? (
              <Split id="approach" title="What we did">
                <Markdown source={project.approach} className="max-w-3xl" />
              </Split>
            ) : null}
            {project.results.length > 0 ? (
              <Split id="results" title="Results">
                <ul className="max-w-3xl space-y-3.5 text-[clamp(1.1875rem,1.05rem+0.5vw,1.5rem)] leading-normal">
                  {project.results.map((result) => (
                    <li key={result.text} className="flex gap-4">
                      <span aria-hidden className="mt-[0.45em] h-3 w-3 shrink-0 rounded-full bg-signal" />
                      <span>
                        {result.text}
                        {result.sourceUrl ? (
                          <>
                            {" "}
                            <TextLink href={result.sourceUrl} external className="text-base">
                              Source
                            </TextLink>
                          </>
                        ) : null}
                      </span>
                    </li>
                  ))}
                </ul>
              </Split>
            ) : null}
            {project.outcome ? (
              <Split id="outcome" title="Outcome">
                <Markdown source={project.outcome} className="max-w-3xl" />
              </Split>
            ) : null}

            {project.images.length > 0 ? (
              <section id="gallery" aria-labelledby="gallery-title" className="border-t-2 border-fg pt-6 lg:pt-8">
                <h2 id="gallery-title" className="text-h3">
                  Gallery
                </h2>
                <div className="mt-8">
                  <Screenshots images={project.images} name={project.title} />
                </div>
              </section>
            ) : null}

            {project.partners.length > 0 ? (
              <Split id="partners" title={project.partners.length > 1 ? "Partners" : "Partner"}>
                <ul className="pt-list pt-list-lg grid gap-x-8 gap-y-2 sm:grid-cols-2">
                  {project.partners.map((partner) => (
                    <li key={partner.slug}>
                      <PartnerTile partner={partner} />
                    </li>
                  ))}
                </ul>
              </Split>
            ) : null}

            {project.servicePages.length > 0 || project.products.length > 0 ? (
              <Split id="related" title={project.servicePages.length > 0 ? "Services used" : "Related products"}>
                {project.servicePages.length > 0 ? (
                  <LinkRows flush rows={project.servicePages.map((service) => ({ href: `/services/${service.slug}`, title: service.name }))} />
                ) : null}
                {project.products.length > 0 ? (
                  <p className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-lg first:mt-0">
                    {project.servicePages.length > 0 ? <span className="text-fg-2">Related products:</span> : null}
                    {project.products.map((product) => (
                      <TextLink key={product.slug} href={`/products/${product.slug}`}>
                        {product.name}
                      </TextLink>
                    ))}
                  </p>
                ) : null}
              </Split>
            ) : null}

            {others.length > 0 ? (
              <Split id="more" title="More work">
                <LinkRows
                  flush
                  rows={others.map((item) => ({
                    href: `/projects/${item.slug}`,
                    title: item.title,
                    text: [item.client, item.services[0]].filter(Boolean).join(", "),
                  }))}
                />
                <p className="mt-8">
                  <TextLink href="/projects">All projects</TextLink>
                </p>
              </Split>
            ) : null}
            <LastUpdated date={project.updatedAt} />
          </Splits>
        </div>
      </article>

      <ClosingCta headline={company.closingHeadline} body={company.closingBody} />
      <PageJsonLd
        path={path}
        name={project.title}
        description={clampDescription(project.summary)}
        breadcrumbs={crumbs}
        datePublished={published}
        dateModified={project.updatedAt}
        nodes={[
          articleJsonLd({
            type: "Article",
            path,
            headline: project.title,
            description: clampDescription(project.summary),
            datePublished: published,
            dateModified: project.updatedAt,
            about: project.servicePages.map((s) => s.name),
          }),
        ]}
      />
    </>
  );
}
