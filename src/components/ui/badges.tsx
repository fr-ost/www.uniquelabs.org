import type { ReleaseStage } from "@/lib/content/enums";
import { RELEASE_STAGE_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";

const DOT: Record<ReleaseStage, string> = {
  AVAILABLE: "bg-live",
  BETA: "bg-beta",
  COMING_SOON: "bg-soon",
  PRIVATE: "bg-private",
  DISCONTINUED: "bg-fg-3",
};

/** How far a product is, e.g. "Available" or "Beta". */
export function StageBadge({ stage, className }: { stage: ReleaseStage; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-[0.9375rem] font-medium whitespace-nowrap text-fg-2", className)}>
      <span aria-hidden className={cn("h-2.5 w-2.5 rounded-full", DOT[stage])} />
      {RELEASE_STAGE_LABELS[stage]}
    </span>
  );
}
