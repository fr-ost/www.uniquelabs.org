import type { CSSProperties } from "react";
import type { MilestoneDTO } from "@/lib/content/types";
import { yearOf } from "@/lib/utils";

/**
 * A few milestones side by side. A ball bounces from year to year: the more
 * years lie between two of them, the higher the jump. It rests at the last
 * one, where we are today (components/motion/journey.ts lets it bounce). On
 * phones the milestones are a list, and the ball runs down its line with the
 * reader.
 */
export function JourneyPreview({ milestones }: { milestones: MilestoneDTO[] }) {
  const years = milestones.map((milestone) => yearOf(milestone.date));
  const column = 100 / milestones.length;
  /** The height of the jump that leads to each milestone, in pixels. */
  const jumps = years.map((year, i) => (i === 0 ? 0 : 34 + 24 * Math.min(4, year - years[i - 1]!)));
  // A quadratic Bézier curve is exactly the path of a thrown ball.
  const hops = jumps.slice(1).map((height, i) => `Q${(i + 0.5) * column} ${130 - 2 * height} ${(i + 1) * column} 130`);
  return (
    <div data-journey>
      <div aria-hidden className="relative hidden h-[140px] lg:block">
        <svg viewBox="0 0 100 140" preserveAspectRatio="none" fill="none" className="absolute inset-0 left-2.5 h-full w-full overflow-visible">
          <path
            d={`M0 130${hops.join("")}`}
            className="stroke-fg-3"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="0.01 10"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {milestones.map((milestone, i) => (
          <span key={milestone.id} className="absolute top-[124px] ml-1 h-3 w-3 rounded-full bg-fg" style={{ left: `${i * column}%` }} />
        ))}
        <span
          data-ball
          className="absolute top-[120px] z-10 h-5 w-5 rounded-full bg-signal will-change-transform"
          style={{ left: `${(milestones.length - 1) * column}%` }}
        />
      </div>
      <ol className="relative grid lg:grid-flow-col lg:auto-cols-fr">
        {/* On phones: from the first year to the last one (.track in globals.css). */}
        <li role="presentation" aria-hidden className="track col-start-1 row-start-1 mt-3 -mb-8 lg:hidden" style={{ gridRowEnd: milestones.length }} />
        {milestones.map((milestone, index) => (
          <li
            key={milestone.id}
            data-year={index}
            className="relative pb-10 pl-10 last:pb-0 max-lg:col-start-1 max-lg:row-start-(--row) lg:pr-8 lg:pb-0 lg:pl-0"
            style={{ "--row": index + 1 } as CSSProperties}
          >
            <span aria-hidden className="absolute top-4 left-1 h-3 w-3 rounded-full bg-fg lg:hidden" />
            <p data-hop={jumps[index]} className="text-h2 tabular lg:mt-5">
              <span data-roll={years[index - 1]}>{years[index]}</span>
            </p>
            <h3 className="mt-3 text-xl">{milestone.title}</h3>
            {milestone.description ? <p className="mt-2 text-fg-2">{milestone.description}</p> : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
