import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface Fact {
  term: string;
  detail: ReactNode;
}

/** Facts as a table without borders around it: the name of the fact, then the fact. */
export function FactList({ facts, className }: { facts: Fact[]; className?: string }) {
  return (
    <dl className={cn("divide-y divide-line", className)}>
      {facts.map((fact) => (
        <div key={fact.term} className="grid gap-x-8 gap-y-1 py-4 first:pt-0 last:pb-0 sm:grid-cols-[12.5rem_minmax(0,1fr)]">
          <dt className="font-semibold">{fact.term}</dt>
          <dd className="text-fg-2">{fact.detail}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Large figures or years in the top of a page. */
export function BigFacts({ facts, className }: { facts: Fact[]; className?: string }) {
  return (
    <dl className={cn("grid grid-cols-2 gap-x-6 gap-y-7", className)}>
      {facts.map((fact) => (
        <div key={fact.term} className="flex flex-col-reverse justify-end border-t-2 border-line pt-4">
          <dt className="mt-1 text-fg-2">{fact.term}</dt>
          <dd className="text-h2 tabular">{fact.detail}</dd>
        </div>
      ))}
    </dl>
  );
}
