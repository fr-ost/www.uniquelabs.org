import Link from "@/components/ui/link";
import type { CompanyFactsDTO } from "@/lib/content/types";
import { formatDate } from "@/lib/utils";

const linkClass = "text-ink-100 underline decoration-white/20 underline-offset-4 transition-colors hover:text-white hover:decoration-signal-500";

/** Joins links with commas: "A, B and C". */
function LinkList({ items }: { items: Array<{ href: string; label: string }> }) {
  return (
    <>
      {items.map((item, index) => (
        <span key={item.href}>
          {index > 0 ? (index === items.length - 1 ? " and " : ", ") : null}
          <Link href={item.href} className={linkClass}>
            {item.label}
          </Link>
        </span>
      ))}
    </>
  );
}

/**
 * The company's key facts as a definition list, rendered from the single
 * source of company facts. Used on /about and /press.
 */
export function KeyFacts({ facts, title = "Key facts" }: { facts: CompanyFactsDTO; title?: string }) {
  const publicProducts = facts.products.filter((p) => !facts.privateProducts.includes(p.slug));
  const rows: Array<{ term: string; detail: React.ReactNode }> = [
    ...(facts.foundingYear ? [{ term: "Founded", detail: facts.foundingYear }] : []),
    ...(facts.location
      ? [{ term: "Headquarters", detail: <>{facts.location}{facts.addressLine ? <span className="block text-sm text-ink-400">{facts.addressLine}</span> : null}</> }]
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
          <Link href="/partnerships" className={linkClass}>
            See all partners
          </Link>
        </>
      ),
    },
    ...(facts.email
      ? [
          {
            term: "Contact",
            detail: (
              <>
                <a href={`mailto:${facts.email}`} className={linkClass}>
                  {facts.email}
                </a>{" "}
                or the{" "}
                <Link href="/contact" className={linkClass}>
                  contact page
                </Link>
              </>
            ),
          },
        ]
      : []),
  ];
  return (
    <section aria-labelledby="key-facts-title" className="surface-card p-6 md:p-8">
      <h2 id="key-facts-title" className="text-eyebrow text-signal-400">
        {title}
      </h2>
      <dl className="mt-6 divide-y divide-white/[0.07]">
        {rows.map((row) => (
          <div key={row.term} className="grid grid-cols-1 gap-1 py-4 first:pt-0 last:pb-0 sm:grid-cols-[10rem_1fr] sm:gap-6">
            <dt className="text-sm font-medium text-ink-400">{row.term}</dt>
            <dd className="text-[0.9375rem] leading-relaxed text-ink-200">{row.detail}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
