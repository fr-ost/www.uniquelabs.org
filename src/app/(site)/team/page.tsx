import type { Metadata } from "next";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import Link from "@/components/ui/link";
import { TeamCard } from "@/components/cards/content-cards";
import { Reveal } from "@/components/motion/reveal";
import { ClosingCta, EmptyState } from "@/components/sections/shared-sections";
import { StructureSection } from "@/components/sections/structure-section";
import { Eyebrow, PageHero } from "@/components/ui/section";
import { getCompany, getCompanyFacts, getDepartments, getTeam } from "@/lib/content/public";
import { pageMetadata } from "@/lib/seo/metadata";
import { pluralize } from "@/lib/utils";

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
  const total = team.leadership.length + team.groups.reduce((sum, g) => sum + g.members.length, 0);

  return (
    <>
      <PageHero
        breadcrumbs={[{ name: "Team", path: "/team" }]}
        eyebrow="Our team"
        title={
          <>
            The people behind {company.name}
            <span className="text-signal-500">.</span>
          </>
        }
        description={teamIntro}
      />

      <StructureSection departments={departments} intro={company.structureIntro} />

      {total === 0 && team.former.length === 0 ? (
        <section className="container-site py-16 md:py-24">
          <EmptyState
            title="Team profiles haven't been published yet"
            body="Profiles of the people behind Unique Labs will appear here."
            action={{ href: "/about", label: `About ${company.name}` }}
          />
        </section>
      ) : (
        <div className="container-site space-y-20 py-16 md:space-y-28 md:py-24">
          {team.leadership.length > 0 ? (
            <section aria-labelledby="leadership-title">
              <div className="flex items-end justify-between gap-6 border-b border-white/[0.07] pb-6">
                <div>
                  <Eyebrow>Leadership</Eyebrow>
                  <h2 id="leadership-title" className="text-display-sm mt-5 text-ink-50">
                    Leadership
                  </h2>
                </div>
                <p className="text-eyebrow text-ink-400">{pluralize(team.leadership.length, "person", "people")}</p>
              </div>
              <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 md:gap-x-5 lg:grid-cols-5">
                {team.leadership.map((member, index) => (
                  <Reveal as="li" key={member.id} delay={(index % 5) * 70}>
                    <TeamCard member={member} />
                  </Reveal>
                ))}
              </ul>
            </section>
          ) : null}

          {team.groups.map((group) => (
            <section key={group.slug} aria-labelledby={`group-${group.slug}`}>
              <div className="flex items-end justify-between gap-6 border-b border-white/[0.07] pb-6">
                <div>
                  <Eyebrow>{group.name}</Eyebrow>
                  <h2 id={`group-${group.slug}`} className="text-display-sm mt-5 text-ink-50">
                    {group.name}
                  </h2>
                  {group.description ? <p className="mt-3 max-w-xl text-ink-400">{group.description}</p> : null}
                </div>
                <p className="text-eyebrow text-ink-400">{pluralize(group.members.length, "person", "people")}</p>
              </div>
              <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 md:gap-x-5 lg:grid-cols-4">
                {group.members.map((member, index) => (
                  <Reveal as="li" key={member.id} delay={(index % 4) * 80}>
                    <TeamCard member={member} />
                  </Reveal>
                ))}
              </ul>
            </section>
          ))}

          {team.former.length > 0 ? (
            <section aria-labelledby="former-title">
              <div className="border-b border-white/[0.07] pb-6">
                <Eyebrow>Alumni</Eyebrow>
                <h2 id="former-title" className="text-display-sm mt-5 text-ink-50">
                  Former team members
                </h2>
              </div>
              <ul className="mt-6 divide-y divide-white/[0.07]">
                {team.former.map((member) => (
                  <li key={member.id} className="flex flex-wrap items-baseline justify-between gap-2 py-4">
                    {member.hasProfilePage ? (
                      <Link href={`/team/${member.slug}`} className="font-display text-lg tracking-[-0.02em] text-ink-100 hover:text-white">
                        {member.name}
                      </Link>
                    ) : (
                      <span className="font-display text-lg tracking-[-0.02em] text-ink-100">{member.name}</span>
                    )}
                    <span className="text-sm text-ink-400">{member.position}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      )}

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
