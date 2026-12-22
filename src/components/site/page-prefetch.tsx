"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

/** How long the mouse must rest on a link. Crossing one on the way elsewhere does not count. */
const HOVER_MS = 60;
/** How long links must stay on screen. While somebody is scrolling, nothing is fetched. */
const REST_MS = 250;

/** The page a link leads to, or null if there is nothing to fetch ahead of time. */
function pageOf(target: EventTarget | null): string | null {
  const link = target instanceof Element ? target.closest<HTMLAnchorElement>('a[href^="/"]') : null;
  if (!link || link.target === "_blank" || link.hasAttribute("download")) return null;
  if (link.pathname === window.location.pathname) return null;
  // Files such as /llms.txt or the RSS feed are not pages.
  if (/\.[a-z0-9]+$/i.test(link.pathname)) return null;
  return link.pathname + link.search;
}

function mayFetchAhead(): boolean {
  // Development builds pages on demand; fetching them early would only slow it down.
  if (process.env.NODE_ENV !== "production") return false;
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return !connection?.saveData;
}

/**
 * Fetches a page shortly before somebody opens it, so moving around the site
 * feels instant without downloading every page that is linked somewhere.
 *
 * - With a mouse: when it rests on a link. Pages in the header are fetched
 *   ahead, because those are opened most and often without a pause.
 * - On touch screens nothing announces a tap, so pages are fetched once their
 *   links have stayed on screen for a moment, never while scrolling.
 * - Any link that is touched or gets keyboard focus.
 *
 * A few listeners serve every link on the site. Renders nothing.
 */
export function PagePrefetch() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!mayFetchAhead()) return;
    let timer: number | undefined;
    let hovered: string | null = null;

    const onPointerOver = (event: PointerEvent) => {
      const page = pageOf(event.target);
      if (page === hovered) return;
      window.clearTimeout(timer);
      hovered = page;
      if (!page) return;
      if (event.pointerType === "mouse") timer = window.setTimeout(() => router.prefetch(page), HOVER_MS);
      else router.prefetch(page);
    };
    const onFocusIn = (event: FocusEvent) => {
      const page = pageOf(event.target);
      if (page) router.prefetch(page);
    };

    document.addEventListener("pointerover", onPointerOver, { passive: true });
    document.addEventListener("focusin", onFocusIn);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, [router]);

  // Runs again on every page: the links in <main> are new ones.
  useEffect(() => {
    if (!mayFetchAhead() || typeof IntersectionObserver === "undefined") return;
    const touch = window.matchMedia("(hover: none)").matches;
    // Links, not pages: the same page is often linked again further down.
    const onScreen = new Set<Element>();
    let timer: number | undefined;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) onScreen.add(entry.target);
        else onScreen.delete(entry.target);
      }
      window.clearTimeout(timer);
      if (onScreen.size === 0) return;
      timer = window.setTimeout(() => {
        new Set([...onScreen].map(pageOf)).forEach((page) => {
          if (page) router.prefetch(page);
        });
      }, REST_MS);
    });
    document
      .querySelectorAll(touch ? 'header a[href^="/"], main a[href^="/"]' : 'header a[href^="/"]')
      .forEach((link) => observer.observe(link));

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [router, pathname]);

  return null;
}
