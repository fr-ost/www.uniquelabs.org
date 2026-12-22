import { cn } from "@/lib/utils";

/**
 * Soft coloured light behind the home hero. Purely decorative and perfectly
 * still: see `.aurora` in globals.css for why it does not move.
 */
export function Aurora({ className }: { className?: string }) {
  return <div aria-hidden className={cn("aurora pointer-events-none absolute inset-0", className)} />;
}
