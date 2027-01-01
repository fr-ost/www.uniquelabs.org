import { cn } from "@/lib/utils";

/**
 * The Unique Labs mark: a geometric "U" whose right arm releases a single
 * signal-coloured ball, the one distinct element. Built on a 40-unit grid.
 */
export function LogoMark({
  className,
  dotClassName,
  title,
  tight = false,
}: {
  className?: string;
  dotClassName?: string;
  title?: string;
  /** Without the empty margin around it, to line it up with other things. */
  tight?: boolean;
}) {
  return (
    <svg
      viewBox={tight ? "7 6.25 26.35 27.75" : "0 0 40 40"}
      fill="none"
      className={cn("shrink-0", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {title ? <title>{title}</title> : null}
      <path d="M9.5 6.5V21a10.5 10.5 0 0 0 21 0v-3.75" stroke="currentColor" strokeWidth="5" />
      <circle cx="30" cy="9.6" r="3.35" className={dotClassName ?? "fill-signal"} />
    </svg>
  );
}

export function Wordmark({ className, name = "Unique Labs" }: { className?: string; name?: string }) {
  const [first, ...rest] = name.split(" ");
  return (
    <span className={cn("wordmark inline-flex items-center gap-2.5", className)}>
      <LogoMark className="h-7 w-7" />
      <span className="font-display text-[1.1875rem] leading-none font-semibold tracking-[-0.04em]">
        {first}
        {rest.length > 0 ? <span className="wordmark-light text-fg-2"> {rest.join(" ")}</span> : null}
      </span>
    </span>
  );
}
