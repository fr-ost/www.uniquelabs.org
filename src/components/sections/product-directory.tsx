"use client";

import { Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { cn, pluralize } from "@/lib/utils";

/**
 * The filterable product list.
 *
 * The page itself is pre-built (static) with every product in it; filtering
 * happens here in the browser, so choosing a filter is instant and opening the
 * page never waits on a server. The chosen filters live in the address
 * (`/products?status=BETA`), so a filtered view can still be shared.
 *
 * Only `AddressQuery` reads the address. Next.js cannot pre-build a component
 * that does, so when the whole list did, every visitor's browser threw the
 * finished cards away and built them again just after the page appeared.
 */

export interface DirectoryItem {
  slug: string;
  category: string | null;
  platforms: string[];
  stage: string;
  /** The rendered product card (a list item). */
  node: ReactNode;
}

export interface FilterOption {
  value: string;
  label: string;
}

type Filters = { category?: string; platform?: string; status?: string };
type FilterKey = keyof Filters;

function hrefFor(filters: Filters, key: FilterKey, value: string | undefined) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...filters, [key]: value })) {
    if (v) params.set(k, v);
  }
  const query = params.toString();
  return query ? `/products?${query}` : "/products";
}

function FilterChip({
  href,
  active,
  onSelect,
  children,
}: {
  href: string;
  active: boolean;
  onSelect: (href: string) => void;
  children: ReactNode;
}) {
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    // Let the browser handle new-tab clicks; otherwise just update the address.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    onSelect(href);
  };
  return (
    <a
      href={href}
      onClick={onClick}
      aria-current={active ? "true" : undefined}
      className={cn(
        "flex h-10 items-center rounded-full px-4 text-[0.9375rem] font-medium whitespace-nowrap transition-colors duration-200",
        active ? "bg-fg text-surface print:text-fg print:underline" : "bg-raised text-fg-2 hover:bg-line hover:text-fg",
      )}
    >
      {children}
    </a>
  );
}

interface DirectoryProps {
  items: DirectoryItem[];
  categories: FilterOption[];
  platforms: FilterOption[];
  stages: FilterOption[];
  /** Shown when the filters match nothing. */
  empty: ReactNode;
}

/** Reports the address's query whenever it changes (first load, back and forward, links). Renders nothing. */
function AddressQuery({ onChange }: { onChange: (query: string) => void }) {
  const query = useSearchParams().toString();
  useEffect(() => onChange(query), [query, onChange]);
  return null;
}

function readFilters(query: string, { categories, platforms, stages }: DirectoryProps): Filters {
  const params = new URLSearchParams(query);
  // Unknown values are ignored rather than shown as an empty result.
  const pick = (key: FilterKey, options: FilterOption[]) => {
    const value = params.get(key);
    return value && options.some((option) => option.value === value) ? value : undefined;
  };
  return { category: pick("category", categories), platform: pick("platform", platforms), status: pick("status", stages) };
}

/**
 * Cards that stay glide to their new places, new ones grow into theirs.
 * `remember` has to be called before the list changes.
 */
function useGlide(change: string) {
  const list = useRef<HTMLUListElement>(null);
  const places = useRef<Map<Element, DOMRect> | null>(null);
  const remember = useCallback(() => {
    places.current = new Map([...(list.current?.children ?? [])].map((card) => [card, card.getBoundingClientRect()]));
  }, []);
  useLayoutEffect(() => {
    const before = places.current;
    places.current = null;
    if (!before || !list.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Nothing comes from further away than this: the screen would be empty until it is there.
    const most = window.innerHeight * 0.3;
    for (const card of list.current.children) {
      const from = before.get(card);
      const to = card.getBoundingClientRect();
      if (from && from.top === to.top && from.left === to.left) continue;
      const down = from ? Math.max(-most, Math.min(most, from.top - to.top)) : 0;
      card.animate([{ transform: from ? `translate(${from.left - to.left}px,${down}px)` : "translateY(2rem) scale(0.88)" }, { transform: "none" }], {
        duration: 600,
        easing: "cubic-bezier(0.3, 1.25, 0.5, 1)",
      });
    }
  }, [change]);
  return { list, remember };
}

export function ProductDirectory(props: DirectoryProps) {
  const { items, categories, platforms, stages, empty } = props;
  const [query, setQuery] = useState("");
  const { list, remember } = useGlide(query);
  const filters = readFilters(query, props);

  const change = useCallback(
    (next: string) => {
      remember();
      setQuery(next);
    },
    [remember],
  );
  const select = (href: string) => {
    // Show the result straight away, then update the address.
    change(href.split("?")[1] ?? "");
    window.history.pushState(null, "", href);
  };

  const groups: Array<{ key: FilterKey; label: string; name: string; options: FilterOption[] }> = [
    { key: "category", label: "Category", name: "Filter by category", options: categories },
    { key: "platform", label: "Platform", name: "Filter by platform", options: platforms },
    { key: "status", label: "Status", name: "Filter by status", options: stages },
  ];
  const visible = items.filter(
    (item) =>
      (!filters.category || item.category === filters.category) &&
      (!filters.platform || item.platforms.includes(filters.platform)) &&
      (!filters.status || item.stage === filters.status),
  );
  const filtered = Boolean(filters.category || filters.platform || filters.status);

  return (
    <>
      {/* The pre-built page shows every product; filters from the address apply once the page is live. */}
      <Suspense fallback={null}>
        <AddressQuery onChange={change} />
      </Suspense>
      <div className="flex flex-col gap-x-12 gap-y-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-3">
          {groups.map((group) =>
            group.options.length > 1 ? (
              <div key={group.key} className="flex flex-wrap items-center gap-2" role="group" aria-label={group.name}>
                <span className="w-full font-semibold sm:w-24">{group.label}</span>
                <FilterChip href={hrefFor(filters, group.key, undefined)} active={!filters[group.key]} onSelect={select}>
                  All
                </FilterChip>
                {group.options.map((option) => (
                  <FilterChip
                    key={option.value}
                    href={hrefFor(filters, group.key, option.value)}
                    active={filters[group.key] === option.value}
                    onSelect={select}
                  >
                    {option.label}
                  </FilterChip>
                ))}
              </div>
            ) : null,
          )}
        </div>
        <p className="shrink-0 text-fg-2" aria-live="polite">
          {filtered ? `${visible.length} of ` : ""}
          {pluralize(items.length, "product")}
        </p>
      </div>

      {visible.length === 0 ? (
        empty
      ) : (
        <ul ref={list} className="mt-12 grid gap-x-6 gap-y-14 md:mt-16 lg:grid-cols-2 lg:gap-y-20">{visible.map((item) => item.node)}</ul>
      )}
    </>
  );
}
