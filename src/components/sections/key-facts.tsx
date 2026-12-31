import { TextLink } from "@/components/ui/button";
import { FactList, type Fact } from "@/components/ui/fact-list";
import type { CompanyFactsDTO } from "@/lib/content/types";
import { formatDate } from "@/lib/utils";

/** Joins links with commas: "A, B and C". */
function LinkList({ items }: { items: Array<{ href: string; label: string }> }) {
  return items.map((item, index) => (
    <span key={item.href}>
      {index > 0 ? (index === items.length - 1 ? " and " : ", ") : null}
      <TextLink href={item.href}>{item.label}</TextLink>
    </span>
  ));
}

/**
 * The company's key facts as a definition list, rendered from the single
 * source of company facts. Used on /about and /press.
 */
export function KeyFacts({ facts }: { facts: CompanyFactsDTO }) {
  const publicProducts = facts.products.filter((p) => !facts.privateProducts.includes(p.slug));
  const rows: Fact[] = [
    ...(facts.foundingYear ? [{ term: "Founded", detail: facts.foundingYear }] : []),
    ...(facts.location
      ? [
          {
            term: "Headquarters",
            detail: (
              <>
                {facts.location}
                {facts.addressLine ? <span className="block text-[0.9375rem] text-fg-3">{facts.addressLine}</span> : null}
              </>
            ),
          },
        ]
      : []),
    ...(facts.founders.length > 0
      ? [{ term: "Leadership", detail: <LinkList items={facts.founders.map((m) => ({ href: `/team/${m.slug}`, label: `${m.name}, ${m.position}` }))} /> }]
      : []),
    { term: "What we do", detail: <LinkList items={facts.services.map((s) => ({ href: `/services/${s.slug}`, label: s.name }))} /> },
    ...(publicProducts.length > 0
      ? [{ term: "Products", detail: <LinkList items={publicProducts.map((p) => ({ href: `/products/${p.slug}`, label: p.name }))} /> }]
      : []),
    {
      term: "Partners",
      detail: (
        <>
          {facts.counts.partners} partners ({facts.counts.tier1Partners} Tier 1), as of {formatDate(facts.partnersUpdated, "MONTH")}.{" "}
          <TextLink href="/partnerships">See all partners</TextLink>
        </>
      ),
    },
    ...(facts.email
      ? [
          {
            term: "Contact",
            detail: (
              <>
                <a href={`mailto:${facts.email}`} className="link">
                  {facts.email}
                </a>{" "}
                or the <TextLink href="/contact">contact page</TextLink>
              </>
            ),
          },
        ]
      : []),
  ];
  return <FactList facts={rows} className="text-lg" />;
}
