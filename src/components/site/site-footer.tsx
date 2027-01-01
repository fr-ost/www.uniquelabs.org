import { FOOTER_NAV } from "@/components/site/nav-items";
import { Icon } from "@/components/ui/icons";
import Link from "@/components/ui/link";
import type { CompanyDTO, SocialLinkDTO } from "@/lib/content/types";

/**
 * The company name as wide as the page, with the ball of the logo as the dot
 * of the "i". The letters jump under the mouse (components/motion/letters.ts).
 */
function GiantName({ name }: { name: string }) {
  const at = name.indexOf("i");
  return (
    <p
      aria-hidden
      data-letters
      // The font size makes "Unique Labs" exactly as wide as the text above it. The
      // "U" keeps some room on its left, which the negative margin takes away. The
      // room above the letters is for their jumps.
      className="pointer-events-none mt-[calc(1.25rem-0.25em)] -mb-[0.16em] -ml-[0.07em] overflow-y-clip pt-[0.35em] font-display text-[calc(100cqw/5.72)] leading-none font-semibold tracking-[-0.055em] whitespace-nowrap select-none"
    >
      {[...name].map((letter, i) =>
        letter === " " ? (
          " "
        ) : (
          <span key={i} data-letter className={i === at ? "giant-i" : undefined}>
            {i === at ? "ı" : letter}
          </span>
        ),
      )}
    </p>
  );
}

export function SiteFooter({
  company,
  socials,
  hiddenPaths = [],
}: {
  company: CompanyDTO;
  socials: SocialLinkDTO[];
  /** Sections with nothing published yet (e.g. /projects, /insights) are not linked. */
  hiddenPaths?: string[];
}) {
  const year = new Date().getUTCFullYear();
  const email = company.contact.contactEmail ?? company.contact.generalEmail;
  const address = company.contact.address;
  return (
    <footer className="tone-ink">
      <div className="container-site pt-[clamp(4rem,2.5rem+5vw,7rem)]">
        <div className="grid grid-cols-1 gap-x-10 gap-y-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-h3 max-w-[17ch]">{company.tagline ?? company.shortDescription}</p>
            {email ? (
              <p className="mt-7">
                <a href={`mailto:${email}`} className="link text-lg">
                  {email}
                </a>
              </p>
            ) : null}
            {address ? (
              <address className="mt-5 max-w-xs text-[0.9375rem] text-fg-3 not-italic">
                {company.name}, {[address.line1, address.line2].filter(Boolean).join(", ")},{" "}
                {[address.city, address.postalCode].filter(Boolean).join(" ")}
                {address.country ? `, ${address.country}` : ""}
              </address>
            ) : null}
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 lg:col-span-7">
            {FOOTER_NAV.map((group) => (
              <div key={group.title}>
                <p className="font-semibold">{group.title}</p>
                <ul className="mt-3">
                  {group.items
                    .filter((item) => !hiddenPaths.includes(item.href))
                    .map((item) => (
                      <li key={item.href}>
                        <Link href={item.href} className="block py-1 text-fg-2 transition-colors hover:text-fg">
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  {group.title === "Company"
                    ? socials.map((social) => (
                        <li key={social.id}>
                          <a
                            href={social.url}
                            target="_blank"
                            rel="noopener noreferrer me"
                            className="inline-flex items-center gap-1 py-1 text-fg-2 transition-colors hover:text-fg"
                          >
                            {social.label}
                            <Icon name="external" className="h-4 w-4" />
                          </a>
                        </li>
                      ))
                    : null}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <p className="mt-14 text-[0.9375rem] text-fg-3 md:mt-20">
          © {year} {company.name}. All rights reserved.
        </p>
        <div className="@container">
          <GiantName name={company.name} />
        </div>
      </div>
    </footer>
  );
}
