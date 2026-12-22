import Link from "@/components/ui/link";
import { ChevronRight } from "lucide-react";

export function Breadcrumbs({ items }: { items: Array<{ name: string; path: string }> }) {
  const all = [{ name: "Home", path: "/" }, ...items];
  return (
    <>
      <nav aria-label="Breadcrumb" className="text-sm">
        <ol className="flex flex-wrap items-center gap-1.5 text-ink-400">
          {all.map((item, index) => {
            const last = index === all.length - 1;
            return (
              <li key={item.path} className="flex max-w-full min-w-0 items-center gap-1.5">
                {last ? (
                  <span aria-current="page" className="truncate text-ink-200">
                    {item.name}
                  </span>
                ) : (
                  <Link href={item.path} className="transition-colors hover:text-ink-50">
                    {item.name}
                  </Link>
                )}
                {!last ? <ChevronRight aria-hidden className="h-3.5 w-3.5 text-ink-600" /> : null}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
