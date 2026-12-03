import { cn } from "@/lib/utils";

const format = (value: number) => Math.round(value).toLocaleString("en-US");

/**
 * A key figure (partners, products, services…). The real value is always the
 * text in the page, from the server HTML onwards: no count-up, nothing that
 * reads "0" while the page loads.
 */
export function StatNumber({ value, suffix = "", className }: { value: number; suffix?: string; className?: string }) {
  return (
    <span className={cn("tabular", className)}>
      {format(value)}
      {suffix}
    </span>
  );
}
