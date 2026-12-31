import type { Metadata } from "next";
import { ProjectCard } from "@/components/cards/project-card";
import { ClosingCta, EmptyState } from "@/components/sections/shared-sections";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { BigFacts } from "@/components/ui/fact-list";
import { Headline, PageHero } from "@/components/ui/section";
import { StatNumber } from "@/components/ui/stat-number";
import { getCompany, getProjects, publishedProjects } from "@/lib/content/public";
import { pageMetadata } from "@/lib/seo/metadata";
import { cn } from "@/lib/utils";

function pageSeo(name: string) {
  return {
    title: "Case studies and projects",
    description: `Case studies and projects by ${name}: Web3 campaigns, launches and software we designed, built and shipped, and what came of them.`,
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const company = await getCompany();
  return pageMetadata({
    ...pageSeo(company.name),
    path: "/projects",
    // Kept out of search results until the first case study is published.
    noIndex: publishedProjects().length === 0,
  });
}

export default async function ProjectsPage() {
  const [projects, company] = await Promise.all([getProjects(), getCompany()]);
  // Featured work first; the order within each group stays as in the content file.
  const sorted = [...projects].sort((a, b) => Number(b.featured) - Number(a.featured));
  const completed = projects.filter((p) => p.status === "COMPLETED").length;

  return (
    <>
      <PageHero
        breadcrumbs={[{ name: "Projects", path: "/projects" }]}
        title={<Headline text="Our work." />}
        description="Projects we have designed, built and shipped: the problem, what we did and what came of it."
        aside={
          projects.length > 0 ? (
            <BigFacts
              facts={[
                { term: "projects", detail: <StatNumber value={projects.length} /> },
                { term: "completed", detail: <StatNumber value={completed} /> },
              ]}
            />
          ) : undefined
        }
      />

      <section className="tone-paper cup" aria-label="Projects">
        <div className="container-site py-section">
          {projects.length === 0 ? (
            <EmptyState
              title="Our first case studies are on their way"
              body="Case studies will appear here: what the client needed, what we did and what came of it."
              action={{ href: "/products", label: "Explore our products" }}
            />
          ) : (
            <>
              <h2 className="sr-only">All projects</h2>
              <ul className={cn("grid gap-x-6 gap-y-14", projects.length > 1 && "lg:grid-cols-2")}>
                {sorted.map((project, index) => (
                  <li key={project.id}>
                    <ProjectCard project={project} priority={index === 0} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>

      <ClosingCta headline={company.closingHeadline} body={company.closingBody} />
      <PageJsonLd
        path="/projects"
        type="CollectionPage"
        name={pageSeo(company.name).title}
        description={pageSeo(company.name).description}
        breadcrumbs={[{ name: "Projects", path: "/projects" }]}
      />
    </>
  );
}
