import type { Metadata } from "next";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { LegalPage } from "@/components/sections/legal-page";
import { getCompany, getSettings } from "@/lib/content/public";
import { siteUrl } from "@/lib/env";
import { pageMetadata } from "@/lib/seo/metadata";

function pageSeo(name: string) {
  const company = { name };
  return {
    title: "Privacy Policy",
    description: `How ${company.name} handles personal information on ${new URL(siteUrl()).host}: no cookies or analytics, what happens when you email us, and your rights.`,
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const company = await getCompany();
  return pageMetadata({
    ...pageSeo(company.name),
    path: "/privacy",
  });
}

export default async function PrivacyPage() {
  const [company, settings] = await Promise.all([getCompany(), getSettings()]);
  return (
    <>
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      body={settings.privacyPolicy}
      updatedAt={settings.privacyUpdatedAt}
      company={company}
      siteUrl={siteUrl()}
      breadcrumbs={[{ name: "Privacy Policy", path: "/privacy" }]}
    />
    <PageJsonLd
      path="/privacy"
      name={pageSeo(company.name).title}
      description={pageSeo(company.name).description}
      breadcrumbs={[{ name: "Privacy Policy", path: "/privacy" }]}
      dateModified={settings.privacyUpdatedAt}
    />
    </>
  );
}
