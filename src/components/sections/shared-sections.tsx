import { LogoMark } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { Headline, SectionHeader } from "@/components/ui/section";
import type { PrincipleDTO } from "@/lib/content/types";
import { cn } from "@/lib/utils";

/** The principles behind our products, as a quiet list. */
export function PrinciplesSection({
  principles,
  intro,
  title = "Principles we build by.",
  className,
}: {
  principles: PrincipleDTO[];
  intro?: string | null;
  title?: string;
  className?: string;
}) {
  if (principles.length === 0) return null;
  return (
    <section className={cn("container-site py-section", className)} aria-labelledby="principles-title">
      <SectionHeader id="principles-title" title={<Headline text={title} />} description={intro} />
      <ul className="mt-10 grid gap-x-6 gap-y-7 sm:grid-cols-2 sm:gap-y-10 md:mt-16 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-12">
        {principles.map((principle, i) => (
          <li key={principle.id} className="ruled pt-4 sm:pt-5" style={{ "--turn": i % 4 } as React.CSSProperties}>
            <h3 className="text-xl">{principle.title}</h3>
            <p className="mt-2 text-fg-2">{principle.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The last thing on every page: get in touch. */
export function ClosingCta({
  headline,
  body,
  primary = { href: "/contact", label: "Get in touch" },
  secondary = { href: "/services", label: "Explore our services" },
}: {
  headline: string | null;
  body: string | null;
  primary?: { href: string; label: string };
  secondary?: { href: string; label: string };
}) {
  return (
    // `clip`, not `hidden`: the ball of the logo follows the scroll of the page, and `hidden` would stand in between.
    <section data-closing className="tone-signal cup overflow-clip" aria-labelledby="closing-title">
      <div className="container-site relative py-section">
        <LogoMark
          tight
          className="move-mark absolute top-[22%] right-[var(--gutter)] hidden h-[56%] overflow-visible lg:block"
          dotClassName="fill-paper"
        />
        <div className="relative lg:max-w-[64%]">
          <h2 id="closing-title" className="text-h1">
            <Headline text={headline ?? "Let's build something genuinely useful."} />
          </h2>
          {body ? <p className="text-lede mt-6 max-w-xl text-fg-2">{body}</p> : null}
          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink href={primary.href} size="lg">
              {primary.label}
            </ButtonLink>
            <ButtonLink href={secondary.href} size="lg" variant="secondary">
              {secondary.label}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Shown where content is still to come. */
export function EmptyState({
  title,
  body,
  action,
  className,
}: {
  title: string;
  body: string;
  action?: { href: string; label: string };
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl", className)}>
      <LogoMark className="h-14 w-14" />
      <h2 className="text-h2 mt-8">{title}</h2>
      <p className="text-lede mt-4 text-fg-2">{body}</p>
      {action ? (
        <ButtonLink href={action.href} className="mt-8">
          {action.label}
        </ButtonLink>
      ) : null}
    </div>
  );
}
