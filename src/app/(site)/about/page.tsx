import type { Metadata } from "next";
import { TeamCard } from "@/components/cards/content-cards";
import { KeyFacts } from "@/components/sections/key-facts";
import { ClosingCta, PrinciplesSection } from "@/components/sections/shared-sections";
import { StructureSection } from "@/components/sections/structure-section";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { TextLink } from "@/components/ui/button";
import { BigFacts } from "@/components/ui/fact-list";
import { Markdown } from "@/components/ui/markdown";
import { Headline, PageHero, SectionHeader } from "@/components/ui/section";
import { Split, Splits } from "@/components/ui/split";
import { Spoken } from "@/components/ui/spoken";
import { StatNumber } from "@/components/ui/stat-number";
import { getCompany, getCompanyFacts, getDepartments, getMilestones, getPrinciples, getTeamPreview } from "@/lib/content/public";
import { clampDescription, pageMetadata } from "@/lib/seo/metadata";
import { yearOf } from "@/lib/utils";

function aboutSeoName(name: string) {
  const { title, description } = aboutSeo(name);
  return { name: title, description };
}

function aboutSeo(name: string) {
  return {
    title: `About ${name}: Web3 Growth Company Since 2019`,
    description: clampDescription(
      `${name} is a Web3 growth and software company from Bangladesh. Founded in 2019 by friends who hunted airdrops, now a partner to 240+ Web3 projects.`,
    ),
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const company = await getCompany();
  const { title, description } = aboutSeo(company.name);
  return pageMetadata({ title, absoluteTitle: true, description, path: "/about" });
}

export default async function AboutPage() {
  const [company, principles, departments, milestones, team, facts] = await Promise.all([
    getCompany(),
    getPrinciples(),
    getDepartments(),
    getMilestones(),
    getTeamPreview(5),
    getCompanyFacts(),
  ]);
  // Numbers come from the content files, never typed in.
  const firstYear = milestones.length > 0 ? Math.min(...milestones.map((m) => Number(yearOf(m.date)))) : null;
  const figures = [
    ...(firstYear ? [{ term: "started", detail: <span data-roll>{firstYear}</span> }] : []),
    ...[
      { term: "partners", value: facts.counts.partners },
      { term: "products", value: facts.counts.products },
      { term: "services", value: facts.counts.services },
    ]
      .filter((figure) => figure.value > 0)
      .map((figure) => ({ term: figure.term, detail: <StatNumber value={figure.value} /> })),
  ];

  return (
    <>
      <PageHero
        breadcrumbs={[{ name: "About", path: "/about" }]}
        title={<Headline text="From a group of friends to a Web3 growth partner." />}
        description={company.shortDescription}
        aside={<BigFacts facts={figures} />}
      />

      <div className="tone-paper cup">
        <Splits>
          {company.whoWeAre ? (
            <Split id="who-we-are" title="Who we are">
              <Markdown source={company.whoWeAre} className="max-w-3xl text-[clamp(1.1875rem,1.05rem+0.5vw,1.5rem)] leading-normal" />
            </Split>
          ) : null}
          {company.whyWeExist ? (
            <Split id="why-we-exist" title={`Why ${company.name} exists`}>
              <Markdown source={company.whyWeExist} className="max-w-3xl" />
            </Split>
          ) : null}
          <Split id="key-facts" title={`About ${company.name}`}>
            <p className="max-w-3xl text-lg text-fg-2">{facts.boilerplate}</p>
            <div className="mt-10">
              <KeyFacts facts={facts} />
            </div>
          </Split>
        </Splits>
      </div>

      {company.mission || company.vision ? (
        <section id="mission-vision" className="tone-ink cup" aria-label="Mission and vision">
          <div className="container-site py-section space-y-16 md:space-y-24">
            {[
              { label: "Our mission", text: company.mission },
              { label: "Our vision", text: company.vision },
            ].map((statement) =>
              statement.text ? (
                <div key={statement.label} className="grid gap-x-12 gap-y-4 lg:grid-cols-12">
                  <h2 className="flex items-center gap-3 text-xl lg:col-span-4 lg:self-start lg:pt-2.5">
                    <span aria-hidden className="h-3 w-3 rounded-full bg-signal" />
                    {statement.label}
                  </h2>
                  <Spoken
                    text={statement.text}
                    className="font-display text-[clamp(1.625rem,1.2rem+1.9vw,3rem)] leading-[1.12] font-semibold tracking-[-0.042em] text-balance lg:col-span-8"
                  />
                </div>
              ) : null,
            )}
          </div>
        </section>
      ) : null}

      <div className="tone-paper cup">
        <div id="philosophy">
          <PrinciplesSection principles={principles} intro={company.philosophyIntro} title="Our philosophy." />
        </div>

        {company.approach || company.longTermDirection ? (
          <Splits className="pt-0">
            {company.approach ? (
              <Split id="approach" title="Our approach to technology">
                <Markdown source={company.approach} className="max-w-3xl" />
              </Split>
            ) : null}
            {company.longTermDirection ? (
              <Split id="direction" title="Our long-term direction">
                <Markdown source={company.longTermDirection} className="max-w-3xl" />
              </Split>
            ) : null}
          </Splits>
        ) : null}

        {team.length > 0 ? (
          <section className="container-site py-section pt-0" aria-labelledby="about-team-title">
            <SectionHeader
              id="about-team-title"
              title={<Headline text="Still the same friends." />}
              description={
                <>
                  The group that started together in 2019 leads the company today.
                  {milestones.length > 0 ? (
                    <>
                      {" "}
                      Want the whole story, year by year? <TextLink href="/journey">Read our journey</TextLink>
                    </>
                  ) : null}
                </>
              }
              action={<TextLink href="/team">Meet the team</TextLink>}
            />
            <ul className="swipe mt-12 grid gap-x-5 gap-y-10 [--swipe:39vw] sm:grid-cols-3 md:mt-16 lg:grid-cols-5">
              {team.map((member) => (
                <li key={member.id}>
                  <TeamCard member={member} sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 60vw" />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <StructureSection departments={departments} intro={company.structureIntro} />
      </div>

      <ClosingCta headline={company.closingHeadline} body={company.closingBody} />
      <PageJsonLd path="/about" type="AboutPage" organization="full" breadcrumbs={[{ name: "About", path: "/about" }]} {...aboutSeoName(company.name)} />
    </>
  );
}
