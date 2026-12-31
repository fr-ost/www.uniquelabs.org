import { cn, formatDate } from "@/lib/utils";

/** "Last updated <date>" for pages whose content has a real change date (YYYY-MM-DD). */
export function LastUpdated({ date, label = "Last updated", className }: { date: string | null | undefined; label?: string; className?: string }) {
  if (!date) return null;
  return (
    <p className={cn("text-[0.9375rem] text-fg-3", className)}>
      {label} <time dateTime={date}>{formatDate(date, "DAY")}</time>
    </p>
  );
}
