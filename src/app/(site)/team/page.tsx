import type { Metadata } from "next";
import { TeamCard } from "@/components/cards/content-cards";
import { ClosingCta, EmptyState } from "@/components/sections/shared-sections";
import { StructureSection } from "@/components/sections/structure-section";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { TextLink } from "@/components/ui/button";
import { Headline, PageHero, SectionHeader } from "@/components/ui/section";
import { getCompany, getCompanyFacts, getDepartments, getTeam } from "@/lib/content/public";
import type { TeamMemberDTO } from "@/lib/content/types";
import { pageMetadata } from "@/lib/seo/metadata";
import { cn } from "@/lib/utils";

function pageSeo(name: string) {
  return {
    title: "Our Team: Web3 Growth & Marketing Leaders",
    description: `Meet the ${name} leadership team: the founders and heads of growth, partnerships and marketing behind our Web3 campaigns and products.`,
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const company = await getCompany();
  return pageMetadata({
    ...pageSeo(company.name),
    path: "/team",
  });
}

function People({ members, className }: { members: TeamMemberDTO[]; className?: string }) {
  return (
    <ul className={cn("grid grid-cols-2 gap-x-4 gap-y-12 sm:grid-cols-3 md:gap-x-6 lg:grid-cols-5", className)}>
      {members.map((member) => (
        <li key={member.id}>
          <TeamCard member={member} sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 60vw" links />
        </li>
      ))}
    </ul>
  );
}

export default async function TeamPage() {
  const [team, company, departments, facts] = await Promise.all([getTeam(), getCompany(), getDepartments(), getCompanyFacts()]);
  // Built only from facts already on the site.
  const leaders = facts.leadership.map((m) => `${m.name} (${m.position})`);
  const teamIntro = [
    `${facts.name} was started${facts.foundingYear ? ` in ${facts.foundingYear}` : ""} by a group of friends who hunted crypto airdrops together.`,
    facts.location ? `Today the company is based in ${facts.location}.` : "",
    leaders.length > 0 ? `The leadership team is ${leaders.length > 1 ? `${leaders.slice(0, -1).join(", ")} and ${leaders.at(-1)}` : leaders[0]}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
  const hasLeaders = team.leadership.length > 0;
  const total = team.leadership.length + team.groups.reduce((sum, g) => sum + g.members.length, 0);

  return (
    <>
      <PageHero
        breadcrumbs={[{ name: "Team", path: "/team" }]}
        title={<Headline text={`The people behind ${company.name}.`} />}
        description={teamIntro}
        // The portraits hang from the dark into the light.
        hang={hasLeaders}
      />

      <div className="tone-paper cup">
        {hasLeaders ? (
          <section className="container-site pb-[clamp(4.5rem,2.6rem+7vw,9rem)]" aria-labelledby="leadership-title">
            <h2 id="leadership-title" className="sr-only">
              Leadership
            </h2>
            <People members={team.leadership} className="-mt-[var(--hang)]" />
          </section>
        ) : null}

        <StructureSection departments={departments} intro={company.structureIntro} />

        {total === 0 && team.former.length === 0 ? (
          <section className="container-site py-section">
            <EmptyState
              title="Team profiles haven't been published yet"
              body={`Profiles of the people behind ${company.name} will appear here.`}
              action={{ href: "/about", label: `About ${company.name}` }}
            />
          </section>
        ) : null}

        {team.groups.map((group) => (
          <section key={group.slug} className="container-site py-section pt-0" aria-labelledby={`group-${group.slug}`}>
            <SectionHeader id={`group-${group.slug}`} title={<Headline text={`${group.name}.`} />} description={group.description} />
            <People members={group.members} className="mt-12 md:mt-16" />
          </section>
        ))}

        {team.former.length > 0 ? (
          <section className="container-site py-section pt-0" aria-labelledby="former-title">
            <h2 id="former-title" className="text-h2">
              <Headline text="Former team members." />
            </h2>
            <ul className="mt-10 divide-y divide-line border-y border-line">
              {team.former.map((member) => (
                <li key={member.id} className="flex flex-wrap items-baseline justify-between gap-2 py-4 text-lg">
                  {member.hasProfilePage ? <TextLink href={`/team/${member.slug}`}>{member.name}</TextLink> : <span className="font-medium">{member.name}</span>}
                  <span className="text-fg-2">{member.position}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      <ClosingCta
        headline="Want to work with us?"
        body="Tell us what you're building, launching or growing."
        primary={{ href: "/contact", label: "Get in touch" }}
        secondary={{ href: "/about", label: `About ${company.name}` }}
      />
      <PageJsonLd
        path="/team"
        type="AboutPage"
        name={pageSeo(company.name).title}
        description={pageSeo(company.name).description}
        breadcrumbs={[{ name: "Team", path: "/team" }]}
      />
    </>
  );
}
