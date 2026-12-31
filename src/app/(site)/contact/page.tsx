import type { Metadata } from "next";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { ButtonLink, TextLink } from "@/components/ui/button";
import { MediaImage } from "@/components/ui/media-image";
import { LinkRows } from "@/components/ui/rows";
import { Headline, PageHero } from "@/components/ui/section";
import { Split, Splits } from "@/components/ui/split";
import { SocialIcon } from "@/components/visuals/social-icon";
import { getCompany, getSocialLinks, getTeam } from "@/lib/content/public";
import { pageMetadata } from "@/lib/seo/metadata";
import { initials } from "@/lib/utils";

function pageSeo(name: string) {
  return {
    title: "Contact Us: Web3 Marketing & KOC Enquiries",
    description: `Contact ${name} at contact@uniquelabs.org or message our admins on Telegram about KOC campaigns, Web3 marketing or blockchain development.`,
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const company = await getCompany();
  return pageMetadata({
    ...pageSeo(company.name),
    path: "/contact",
  });
}

/** "https://t.me/JustJibon" → "JustJibon" */
function telegramUsername(url: string) {
  return url.replace(/^https?:\/\/(t\.me|telegram\.me)\//i, "").replace(/\/+$/, "");
}

export default async function ContactPage() {
  const [company, socials, team] = await Promise.all([getCompany(), getSocialLinks(), getTeam()]);
  const contact = company.contact;
  const mainEmail = contact.contactEmail;
  // Extra addresses, shown only when they differ from the main one.
  const otherEmails = [
    { label: "Business", email: contact.businessEmail },
    { label: "Partnerships", email: contact.partnershipEmail },
    { label: "Press & media", email: contact.pressEmail },
  ].filter((c): c is { label: string; email: string } => Boolean(c.email) && c.email !== mainEmail);
  // Admins you can message directly: the leadership team's Telegram accounts (from team.ts).
  const admins = team.leadership.filter((member) => member.telegramUrl);
  const address = contact.address;
  const location = address
    ? [address.line1, address.line2, [address.city, address.postalCode].filter(Boolean).join(" "), address.region, address.country].filter(Boolean).join(", ")
    : contact.country;

  return (
    <>
      <PageHero
        breadcrumbs={[{ name: "Contact", path: "/contact" }]}
        title={<Headline text={`Contact ${company.name}.`} />}
        description={contact.intro ?? "Tell us what you're working on. We read every message."}
      />

      {mainEmail ? (
        <section className="tone-signal cup" aria-labelledby="email-title">
          <div className="container-site py-[clamp(3.5rem,2rem+5vw,7rem)]">
            <h2 id="email-title" className="text-h3">
              Email
            </h2>
            <div className="@container mt-3">
              {/* As wide as the page. A letter of Sora takes about 0.535 of the font size at this spacing. */}
              <a
                href={`mailto:${mainEmail}`}
                className="inline-block font-display leading-[1.2] font-semibold tracking-[-0.055em] whitespace-nowrap decoration-[0.05em] underline-offset-[0.12em] hover:underline"
                style={{ fontSize: `calc(100cqw / ${(mainEmail.length * 0.535).toFixed(2)})` }}
              >
                {mainEmail}
              </a>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-10 gap-y-6">
              <ButtonLink href={`mailto:${mainEmail}`} size="lg">
                Send an email
              </ButtonLink>
              <p className="max-w-md text-lg text-fg-2">The main {company.name} inbox for business, partnerships, press and general questions.</p>
            </div>
            {otherEmails.length > 0 ? (
              <dl className="mt-10 flex flex-wrap gap-x-12 gap-y-4 text-lg">
                {otherEmails.map((item) => (
                  <div key={item.label}>
                    <dt className="text-fg-2">{item.label}</dt>
                    <dd>
                      <a href={`mailto:${item.email}`} className="link break-all">
                        {item.email}
                      </a>
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
        </section>
      ) : null}

      <div className="tone-paper cup">
        <Splits>
          {admins.length > 0 ? (
            <Split
              id="telegram"
              title="Message an admin on Telegram"
              note={`Reach the team directly. These are the official ${company.name} admin accounts.`}
            >
              <ul className="divide-y divide-line">
                {admins.map((member) => (
                  <li key={member.id} className="py-4 first:pt-0 last:pb-0">
                    <a href={member.telegramUrl!} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4 md:gap-6">
                      <span className="portrait block w-14 shrink-0 md:w-[4.5rem]">
                        {member.photo ? (
                          <MediaImage media={member.photo} alt="" fill sizes="72px" />
                        ) : (
                          <span aria-hidden className="absolute inset-0 flex items-center justify-center font-display text-xl font-semibold">
                            {initials(member.name)}
                          </span>
                        )}
                      </span>
                      <span className="grid min-w-0 flex-1 gap-x-6 gap-y-1.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                        <span>
                          <span className="block font-display text-xl leading-tight font-semibold tracking-[-0.03em] md:text-2xl">{member.name}</span>
                          <span className="mt-0.5 block text-fg-2">{member.position}</span>
                        </span>
                        <span className="inline-flex items-center gap-2 font-medium group-hover:underline group-hover:underline-offset-4">
                          <SocialIcon platform="TELEGRAM" className="h-5 w-5 shrink-0" />
                          <span className="break-all">@{telegramUsername(member.telegramUrl!)}</span>
                        </span>
                      </span>
                      <span className="sr-only"> on Telegram (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </Split>
          ) : null}

          {location ? (
            <Split id="location" title="Location">
              <address className="max-w-2xl text-[clamp(1.1875rem,1.05rem+0.5vw,1.5rem)] leading-normal not-italic">{location}</address>
            </Split>
          ) : null}

          {socials.length > 0 ? (
            <Split id="follow" title={`Follow ${company.name}`}>
              <ul className="flex flex-wrap gap-x-7 gap-y-2.5 text-lg">
                {socials.map((social) => (
                  <li key={social.id}>
                    <TextLink href={social.url} external>
                      {social.label}
                    </TextLink>
                  </li>
                ))}
              </ul>
            </Split>
          ) : null}

          <LinkRows
            heading="h2"
            rows={[
              { href: "/partnerships", title: "Interested in partnering?", text: "See how we work with partners." },
              { href: "/products", title: "Looking for a product?", text: "Browse everything we build." },
            ]}
          />
        </Splits>
      </div>
      <PageJsonLd
        path="/contact"
        type="ContactPage"
        name={pageSeo(company.name).title}
        description={pageSeo(company.name).description}
        breadcrumbs={[{ name: "Contact", path: "/contact" }]}
      />
    </>
  );
}
