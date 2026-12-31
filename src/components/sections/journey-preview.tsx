import type { MilestoneDTO } from "@/lib/content/types";
import { yearOf } from "@/lib/utils";

/**
 * A few milestones side by side. A ball bounces from year to year: the more
 * years lie between two of them, the higher the jump. The last one is where we
 * are today.
 */
export function JourneyPreview({ milestones }: { milestones: MilestoneDTO[] }) {
  const years = milestones.map((milestone) => yearOf(milestone.date));
  const column = 100 / milestones.length;
  // A quadratic Bézier curve is exactly the path of a thrown ball.
  const hops = years.slice(1).map((year, i) => {
    const height = 34 + 24 * Math.min(4, year - years[i]!);
    return `Q${(i + 0.5) * column} ${130 - 2 * height} ${(i + 1) * column} 130`;
  });
  return (
    <div>
      <div aria-hidden className="relative ml-2.5 hidden h-[8.75rem] lg:block">
        <svg viewBox="0 0 100 140" preserveAspectRatio="none" fill="none" className="absolute inset-0 h-full w-full overflow-visible">
          <path
            d={`M0 130${hops.join("")}`}
            className="stroke-fg-3"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="0.01 10"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
      <ol className="grid border-l-2 border-line lg:grid-flow-col lg:auto-cols-fr lg:border-0">
        {milestones.map((milestone, index) => (
          <li key={milestone.id} className="relative pb-10 pl-8 last:pb-0 lg:pr-8 lg:pb-0 lg:pl-0">
            <span
              aria-hidden
              className={
                index === milestones.length - 1
                  ? "absolute top-3 -left-[0.6875rem] h-5 w-5 rounded-full bg-signal lg:-top-5 lg:left-0"
                  : "absolute top-4 -left-[0.4375rem] h-3 w-3 rounded-full bg-fg lg:-top-4 lg:left-1"
              }
            />
            <p className="text-h2 tabular lg:mt-5">{years[index]}</p>
            <h3 className="mt-3 text-xl">{milestone.title}</h3>
            {milestone.description ? <p className="mt-2 text-fg-2">{milestone.description}</p> : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
