import { ButtonLink, TextLink } from "@/components/ui/button";
import { Headline } from "@/components/ui/section";
import { CupOfCoins } from "@/components/visuals/cup/cup-of-coins";
import type { CompanyDTO, PartnerDTO } from "@/lib/content/types";

/** The first screen: what the company does, and its logo filling up with partners. */
export function HomeHero({ company, coins, partnerCount }: { company: CompanyDTO; coins: PartnerDTO[]; partnerCount: number }) {
  return (
    <section className="tone-ink cup overflow-hidden" aria-labelledby="hero-title">
      <div className="container-site grid items-center gap-x-10 gap-y-14 pt-[calc(var(--header-height)+2.5rem)] pb-[calc(var(--cup)+1rem)] lg:min-h-[min(100svh,62rem)] lg:grid-cols-[minmax(0,1.36fr)_minmax(0,1fr)] lg:pt-[calc(var(--header-height)+1rem)] lg:pb-12">
        <div>
          {/* One H1, two parts: what we do (in the words people search for), then the slogan. */}
          <h1 id="hero-title">
            {company.heroEyebrow ? (
              <span className="text-lede block font-sans font-medium text-fg-2">{company.heroEyebrow}</span>
            ) : null}{" "}
            <span className="text-hero mt-5 block max-w-[5.2em] lg:mt-6">
              <Headline text={company.heroHeadline} />
            </span>
          </h1>
          <p className="text-lede mt-8 max-w-[35rem] text-fg-2">{company.heroDescription}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink href="/services" size="lg">
              {company.primaryCtaLabel}
            </ButtonLink>
            <ButtonLink href="/about" size="lg" variant="secondary">
              {company.secondaryCtaLabel}
            </ButtonLink>
          </div>
        </div>

        {coins.length > 0 ? (
          <div className="mx-auto w-full max-w-[min(24rem,82vw)] lg:max-w-[min(100%,66svh)]">
            <CupOfCoins
              coins={coins.map((partner) => ({ id: partner.slug, src: partner.logo!.url }))}
              label={`The ${company.name} logo as a cup, filled with the logos of ${coins.length} partners`}
            />
            <p className="mt-6 text-center text-fg-2">
              {coins.length} of our <TextLink href="/partnerships">{partnerCount} partners</TextLink>
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
