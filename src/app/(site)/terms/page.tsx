import type { Metadata } from "next";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { LegalPage } from "@/components/sections/legal-page";
import { getCompany, getSettings } from "@/lib/content/public";
import { siteUrl } from "@/lib/env";
import { pageMetadata } from "@/lib/seo/metadata";

function pageSeo(name: string) {
  const company = { name };
  return {
    title: "Terms of Use",
    description: `The terms of use for the ${company.name} website: our services and products, intellectual property, external links, disclaimers and changes.`,
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const company = await getCompany();
  return pageMetadata({
    ...pageSeo(company.name),
    path: "/terms",
  });
}

export default async function TermsPage() {
  const [company, settings] = await Promise.all([getCompany(), getSettings()]);
  return (
    <>
    <LegalPage
      eyebrow="Legal"
      title="Terms of Use"
      body={settings.termsOfUse}
      updatedAt={settings.termsUpdatedAt}
      company={company}
      siteUrl={siteUrl()}
      breadcrumbs={[{ name: "Terms of Use", path: "/terms" }]}
    />
    <PageJsonLd
      path="/terms"
      name={pageSeo(company.name).title}
      description={pageSeo(company.name).description}
      breadcrumbs={[{ name: "Terms of Use", path: "/terms" }]}
      dateModified={settings.termsUpdatedAt}
    />
    </>
  );
}
