import type { ReactNode } from "react";
import Link from "@/components/ui/link";
import { cn } from "@/lib/utils";

export interface Row {
  href: string;
  title: string;
  text?: ReactNode;
}

/** Links to other pages, one under the other, with a line about each (.row in globals.css). */
export function LinkRows({
  rows,
  heading: Heading = "h3",
  flush = false,
  className,
}: {
  rows: Row[];
  heading?: "h2" | "h3";
  /** No line above the first one, because there already is one. */
  flush?: boolean;
  className?: string;
}) {
  return (
    <ul className={cn("rows", flush && "rows-flush", className)}>
      {rows.map((row) => (
        <li key={row.href}>
          <Link href={row.href} className="row">
            <Heading className="row-title">{row.title}</Heading>
            {row.text ? <div className="row-text">{row.text}</div> : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}
