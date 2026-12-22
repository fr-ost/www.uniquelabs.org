"use client";

import { useEffect } from "react";

/**
 * Links to another part of the same page glide there. Everything else jumps.
 *
 * `scroll-behavior: smooth` in the stylesheet looks simpler, but it applies to
 * every jump the browser makes on its own. Pressing Back showed the top of the
 * page and then travelled down through all of it for over a second, and so did
 * searching in the page and moving with the Tab key. So the browser's smooth
 * scrolling is switched on for the one jump that should glide, then off again.
 *
 * One listener serves every link on the site. Renders nothing.
 */
export function SmoothAnchors() {
  useEffect(() => {
    const root = document.documentElement;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let clickedAt = Number.NEGATIVE_INFINITY;

    const off = () => {
      root.style.scrollBehavior = "";
    };
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('main a[href^="#"]') : null;
      if (!link || reducedMotion.matches) return off();
      root.style.scrollBehavior = "smooth";
      clickedAt = event.timeStamp;
    };
    const onPopState = (event: PopStateEvent) => {
      // Following such a link is reported as a history change too, right after
      // the click. Only Back and Forward come without one.
      if (event.timeStamp - clickedAt > 250) off();
    };

    // Capture: runs before the browser or the router acts on the click.
    document.addEventListener("click", onClick, true);
    document.addEventListener("scrollend", off);
    window.addEventListener("popstate", onPopState, true);
    return () => {
      off();
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("scrollend", off);
      window.removeEventListener("popstate", onPopState, true);
    };
  }, []);

  return null;
}
