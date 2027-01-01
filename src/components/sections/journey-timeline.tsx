import { TextLink } from "@/components/ui/button";
import { MediaImage } from "@/components/ui/media-image";
import type { MilestoneDTO } from "@/lib/content/types";
import { MILESTONE_KIND_LABELS } from "@/lib/labels";
import { formatDate, yearOf } from "@/lib/utils";

/**
 * The story year by year. The year stays in sight while its milestones scroll
 * by, and the ball travels down the line with the reader (`.track` in
 * globals.css).
 */
export function JourneyTimeline({ milestones }: { milestones: MilestoneDTO[] }) {
  const years = [...new Set(milestones.map((milestone) => yearOf(milestone.date)))].map((year) => ({
    year,
    items: milestones.filter((milestone) => yearOf(milestone.date) === year),
  }));
  return (
    <ol className="relative">
      <li role="presentation" aria-hidden className="track absolute inset-y-0 -left-1 lg:left-[calc(33.333%-2.0625rem)]" />
      {years.map(({ year, items }, i) => (
        <li key={year} id={`year-${year}`} className="grid gap-x-12 gap-y-5 pb-16 pl-7 last:pb-0 md:pb-24 md:pl-10 lg:grid-cols-12 lg:pl-0">
          <p className="text-h1 tabular lg:sticky lg:top-[calc(var(--header-height)+2rem)] lg:col-span-4 lg:self-start">
            {/* Turns over from the year before when the ball passes (components/motion/numbers.ts). */}
            <span data-roll={years[i - 1]?.year}>{year}</span>
          </p>
          <ol className="space-y-14 lg:col-span-8 lg:space-y-20 lg:pt-3">
            {items.map((milestone) => (
              <li key={milestone.id}>
                <p className="text-fg-3">
                  {MILESTONE_KIND_LABELS[milestone.kind]}, <time dateTime={milestone.date.slice(0, 10)}>{formatDate(milestone.date, milestone.precision)}</time>
                </p>
                <h2 className="text-h3 mt-2 max-w-[24ch]">{milestone.title}</h2>
                {milestone.description ? <p className="mt-3 max-w-2xl text-lg text-fg-2">{milestone.description}</p> : null}
                {milestone.image ? (
                  <MediaImage media={milestone.image} sizes="(min-width: 1024px) 45vw, 90vw" className="mt-7 w-full max-w-2xl rounded-[var(--radius-tile)]" />
                ) : null}
                {milestone.product || milestone.collaboration || milestone.sourceUrl ? (
                  <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
                    {milestone.product ? <TextLink href={`/products/${milestone.product.slug}`}>{milestone.product.name}</TextLink> : null}
                    {milestone.collaboration ? (
                      <TextLink href={`/partnerships/${milestone.collaboration.slug}`}>{milestone.collaboration.title}</TextLink>
                    ) : null}
                    {milestone.sourceUrl ? (
                      <TextLink href={milestone.sourceUrl} external>
                        {milestone.sourceLabel ?? "Source"}
                      </TextLink>
                    ) : null}
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
        </li>
      ))}
    </ol>
  );
}
