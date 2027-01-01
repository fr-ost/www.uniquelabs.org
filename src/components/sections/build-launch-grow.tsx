import { TextLink } from "@/components/ui/button";
import { Pictogram, type PictogramKind } from "@/components/visuals/pictograms";
import { getServicePages } from "@/lib/content/public";

/**
 * How Unique Labs helps (from the owner's positioning: helping brands and Web3
 * projects build, launch and grow), and the services that belong to each step.
 */
export const DIRECTION: Array<{ kind: PictogramKind; label: string; title: string; body: string; services: string[] }> = [
  {
    kind: "build",
    label: "Build",
    title: "Blockchain, software & AI",
    body: "Smart contracts, dApps, extensions, websites and AI-powered tools.",
    services: ["blockchain-development", "chrome-extension-development"],
  },
  {
    kind: "launch",
    label: "Launch",
    title: "Strategy & KOC",
    body: "Consultancy and KOC campaigns that put the right message in front of the right people.",
    services: ["koc-marketing", "kol-marketing", "token-launch-marketing", "web3-consulting"],
  },
  {
    kind: "grow",
    label: "Grow",
    title: "Digital marketing",
    body: "Content, community and campaigns that keep momentum going.",
    services: ["digital-marketing", "community-management"],
  },
];

export async function BuildLaunchGrow({ className }: { className?: string }) {
  const pages = await getServicePages();
  return (
    <ol className={className ?? "grid gap-x-6 gap-y-12 lg:grid-cols-3"}>
      {/* No `rise` here: the drawings perform as soon as somebody gets to them, so they stand still themselves. */}
      {DIRECTION.map((step) => (
        <li key={step.kind} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-6 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-x-10 lg:block">
          <Pictogram kind={step.kind} className="self-start" />
          <div className="lg:mt-8">
            <h3 className="text-h2">{step.label}</h3>
            <p className="mt-3 max-w-sm text-lg text-fg-2">
              <span className="font-semibold text-fg">{step.title}.</span> {step.body}
            </p>
            <ul className="mt-5 flex flex-col items-start gap-2">
              {step.services.map((slug) => {
                const page = pages.find((other) => other.slug === slug);
                return page ? (
                  <li key={slug}>
                    <TextLink href={`/services/${slug}`}>{page.name}</TextLink>
                  </li>
                ) : null;
              })}
            </ul>
          </div>
        </li>
      ))}
    </ol>
  );
}
