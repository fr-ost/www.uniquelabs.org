import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A list of `Split` parts, with the same room between them on every page. */
export function Splits({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("container-site py-section space-y-[clamp(3.5rem,2.5rem+4vw,6.5rem)]", className)}>{children}</div>;
}

/**
 * One part of a page: the heading on the left and the text on the right. On
 * wide screens the heading stays in sight while a long text scrolls by.
 */
export function Split({
  id,
  title,
  note,
  children,
  className,
}: {
  id: string;
  title: ReactNode;
  /** A sentence under the heading. */
  note?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn("grid gap-x-12 gap-y-6 border-t-2 border-fg pt-6 lg:grid-cols-12 lg:pt-8", className)}
    >
      <div className="lg:sticky lg:top-[calc(var(--header-height)+2rem)] lg:col-span-4 lg:self-start">
        <h2 id={`${id}-title`} className="text-h3 max-w-[18ch]">
          {title}
        </h2>
        {note ? <p className="mt-4 max-w-xs text-lg text-fg-2">{note}</p> : null}
      </div>
      <div className="min-w-0 lg:col-span-8">{children}</div>
    </section>
  );
}
