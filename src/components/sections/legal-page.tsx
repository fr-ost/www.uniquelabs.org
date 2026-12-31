import { Markdown } from "@/components/ui/markdown";
import { PageHero } from "@/components/ui/section";
import type { CompanyDTO } from "@/lib/content/types";
import { displayHost, formatDate } from "@/lib/utils";

export function LegalPage({
  title,
  body,
  updatedAt,
  company,
  siteUrl,
  breadcrumbs,
}: {
  title: string;
  body: string;
  updatedAt: string | null;
  company: CompanyDTO;
  siteUrl: string;
  breadcrumbs?: Array<{ name: string; path: string }>;
}) {
  const email = company.contact.contactEmail ?? company.contact.generalEmail;
  const tokens = {
    company: company.legalName ?? company.name,
    site: displayHost(siteUrl),
    contact: email ? `[${email}](mailto:${email})` : "our [contact page](/contact)",
  };
  return (
    <>
      <PageHero breadcrumbs={breadcrumbs} title={title} description={updatedAt ? `Last updated ${formatDate(updatedAt, "DAY")}` : undefined} />
      <div className="tone-paper cup">
        <div className="container-site py-section">
          <Markdown source={body} tokens={tokens} className="max-w-3xl" />
        </div>
      </div>
    </>
  );
}
