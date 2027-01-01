import { Icon } from "@/components/ui/icons";
import Link from "@/components/ui/link";
import { MediaImage } from "@/components/ui/media-image";
import { PartnerLogo } from "@/components/ui/partner-logo";
import { SocialIcon } from "@/components/visuals/social-icon";
import type { CollaborationCardDTO, PartnerDTO, TeamMemberDTO } from "@/lib/content/types";
import { COLLABORATION_CATEGORY_LABELS } from "@/lib/labels";
import { formatDate, initials } from "@/lib/utils";

/** A documented partnership with its source. */
export function CollaborationCard({ collaboration }: { collaboration: CollaborationCardDTO }) {
  const partnerNames = collaboration.partners.map((p) => p.name).join(" and ");
  const meta = [
    COLLABORATION_CATEGORY_LABELS[collaboration.category],
    collaboration.date ? formatDate(collaboration.date.date, collaboration.date.precision, "short") : null,
  ]
    .filter(Boolean)
    .join(", ");
  return (
    <article className="relative flex h-full flex-col rounded-[var(--radius-tile)] bg-card p-6 md:p-8">
      {collaboration.cover ? (
        <div className="relative mb-6 aspect-[16/9] overflow-hidden rounded-xl bg-raised">
          <MediaImage media={collaboration.cover} fill sizes="(min-width: 1024px) 40vw, 92vw" />
        </div>
      ) : collaboration.partners.some((partner) => partner.logo) ? (
        <div className="mb-6 flex h-12 items-center gap-3">
          {collaboration.partners.slice(0, 3).map((partner) =>
            partner.logo ? (
              <PartnerLogo key={partner.slug} logo={partner.logo} alt={`${partner.name} logo`} className="h-12 w-12 rounded-full object-cover" />
            ) : null,
          )}
        </div>
      ) : null}
      <p className="text-[0.9375rem] text-fg-3">{meta}</p>
      <h3 className="text-h3 mt-1.5">{collaboration.title}</h3>
      {partnerNames ? <p className="mt-2 font-medium">With {partnerNames}</p> : null}
      <p className="mt-2 text-fg-2">{collaboration.summary}</p>
      {collaboration.sourceUrl ? (
        <p className="mt-auto pt-6">
          <a href={collaboration.sourceUrl} target="_blank" rel="noopener noreferrer" className="link relative z-10 inline-flex items-center gap-1">
            {collaboration.sourceLabel ?? "Original source"}
            <Icon name="external" className="h-4 w-4" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      ) : null}
      <Link href={`/partnerships/${collaboration.slug}`} className="absolute inset-0 rounded-[inherit]">
        <span className="sr-only">Read about {collaboration.title}</span>
      </Link>
    </article>
  );
}

/** Portrait in the shape of the "U", name, position and links. */
export function TeamCard({ member, sizes = "(min-width: 1024px) 20vw, 50vw", links = false }: { member: TeamMemberDTO; sizes?: string; links?: boolean }) {
  const content = (
    <>
      <div className="portrait">
        {member.photo ? (
          <MediaImage media={member.photo} fill sizes={sizes} />
        ) : (
          <span aria-hidden className="absolute inset-0 flex items-center justify-center font-display text-5xl font-semibold text-fg-3">
            {initials(member.name)}
          </span>
        )}
      </div>
      <h3 className="mt-5 text-xl">{member.name}</h3>
      <p className="mt-1 text-fg-2">{member.position}</p>
    </>
  );
  const socials = [
    { platform: "X" as const, label: "X", url: member.xUrl },
    { platform: "TELEGRAM" as const, label: "Telegram", url: member.telegramUrl },
    { platform: "LINKEDIN" as const, label: "LinkedIn", url: member.linkedinUrl },
    { platform: "GITHUB" as const, label: "GitHub", url: member.githubUrl },
  ].filter((social) => social.url);
  return (
    <div>
      {member.hasProfilePage ? (
        <Link href={`/team/${member.slug}`} className="person">
          {content}
        </Link>
      ) : (
        content
      )}
      {links && socials.length > 0 ? (
        <ul className="mt-3 -ml-2.5 flex">
          {socials.map((social) => (
            <li key={social.platform}>
              <a
                href={social.url!}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${member.name} on ${social.label}`}
                className="flex h-10 w-10 items-center justify-center rounded-full text-fg-2 transition-colors hover:bg-fg hover:text-surface"
              >
                <SocialIcon platform={social.platform} className="h-[1.125rem] w-[1.125rem]" />
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/** A partner in the network: logo, name and role. Links to the partner's X profile. */
export function PartnerTile({ partner }: { partner: PartnerDTO }) {
  const href = partner.xHandle ? `https://x.com/${partner.xHandle}` : partner.websiteUrl;
  const body = (
    <>
      {/* Styles live in globals.css (.pt-*): this repeats 243 times on
          /partnerships, so short class names keep the page light. */}
      {partner.logo ? (
        <PartnerLogo logo={partner.logo} alt={`${partner.name} logo`} className="pt-logo" />
      ) : (
        <span aria-hidden className="pt-logo pt-initials">
          {initials(partner.name)}
        </span>
      )}
      <span className="pt-body">
        <span className="pt-name">{partner.name}</span>
        {partner.role ? <span className="pt-role">{partner.role}</span> : null}
      </span>
    </>
  );
  const label = `${partner.name}${partner.role ? `, ${partner.role}` : ""} (opens X in a new tab)`;
  if (partner.proofUrl) {
    // Two links in one tile: the tile itself (X profile) and the campaign proof.
    return (
      <div className="pt">
        {href ? <a href={href} target="_blank" rel="noopener noreferrer" className="absolute inset-0" aria-label={label} /> : null}
        {body}
        <a href={partner.proofUrl} target="_blank" rel="noopener noreferrer" className="link relative shrink-0 text-sm">
          View campaign
          <span className="sr-only"> with {partner.name} (opens in a new tab)</span>
        </a>
      </div>
    );
  }
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className="pt" aria-label={label}>
      {body}
    </a>
  ) : (
    <div className="pt">{body}</div>
  );
}
