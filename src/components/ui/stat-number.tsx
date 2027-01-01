import { cn } from "@/lib/utils";

const format = (value: number) => Math.round(value).toLocaleString("en-US");

/**
 * A key figure (partners, products, services…). The real value is always the
 * text in the page, from the server HTML onwards: nothing reads "0" while the
 * page loads. Digits that roll into place only lie on top of it for a moment
 * (components/motion/numbers.ts).
 */
export function StatNumber({ value, suffix = "", className }: { value: number; suffix?: string; className?: string }) {
  return (
    <span data-roll className={cn("tabular", className)}>
      {format(value)}
      {suffix}
    </span>
  );
}
