import { JsonLdScript } from "@/components/seo/json-ld-script";
import { getCompanyFacts } from "@/lib/content/public";
import { pageGraph, type PageGraphInput } from "@/lib/seo/json-ld";

/**
 * The page's structured data: one JSON-LD @graph with the organization, the
 * website, this web page, its breadcrumbs and the page's own nodes. Every page
 * renders exactly one of these.
 */
export async function PageJsonLd(props: PageGraphInput) {
  const facts = await getCompanyFacts();
  return <JsonLdScript data={pageGraph(facts, props)} />;
}
