import Link from "@/components/ui/link";

export function Breadcrumbs({ items }: { items: Array<{ name: string; path: string }> }) {
  const all = [{ name: "Home", path: "/" }, ...items];
  return (
    <nav aria-label="Breadcrumb" className="text-[0.9375rem]">
      <ol className="flex flex-wrap items-center gap-x-2 text-fg-3">
        {all.map((item, index) => (
          <li key={item.path} className="flex max-w-full min-w-0 items-center gap-x-2">
            {index === all.length - 1 ? (
              <span aria-current="page" className="truncate text-fg-2">
                {item.name}
              </span>
            ) : (
              <>
                <Link href={item.path} className="py-1 transition-colors hover:text-fg">
                  {item.name}
                </Link>
                <span aria-hidden>/</span>
              </>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
