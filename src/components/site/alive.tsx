"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Brings the page to life once it is there: the ball that hops over headlines,
 * coins that jump, the three drawings. All of it is fetched after the page has
 * loaded and not at all for people who prefer no motion, so it never delays
 * anything. Renders nothing.
 */
export function Alive() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop: (() => void) | undefined;
    let gone = false;
    const start = () =>
      void import("@/components/motion/conductor").then(({ conduct }) => {
        if (!gone) stop = conduct();
      });
    // Safari has no requestIdleCallback.
    const wait = window.requestIdleCallback ? window.requestIdleCallback(start, { timeout: 1500 }) : window.setTimeout(start, 200);
    return () => {
      gone = true;
      if (window.cancelIdleCallback) window.cancelIdleCallback(wait);
      else window.clearTimeout(wait);
      stop?.();
    };
    // Again on every page: its elements are new ones.
  }, [pathname]);

  return null;
}
