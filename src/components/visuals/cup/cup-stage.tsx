"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Holds the coins. The fall itself is plain CSS. This part only tells it when
 * the cup has come onto a small screen, and fetches the code for playing with
 * the coins once somebody points at them.
 */
export function CupStage({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = ref.current;
    if (!stage) return;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        stage.dataset.play = "";
        seen.disconnect();
      },
      { threshold: 0.4 },
    );
    seen.observe(stage);

    let stop: (() => void) | undefined;
    let gone = false;
    let tap: MouseEvent | undefined;
    const remember = (event: MouseEvent) => {
      tap = event;
    };
    const start = () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      stage.addEventListener("click", remember);
      void import("./engine").then(({ play }) => {
        stage.removeEventListener("click", remember);
        if (!gone) stop = play(stage, tap);
      });
    };
    stage.addEventListener("pointerover", start, { once: true });
    return () => {
      gone = true;
      seen.disconnect();
      stage.removeEventListener("pointerover", start);
      stop?.();
    };
  }, []);

  return (
    <div ref={ref} role="img" aria-label={label} className={className}>
      {children}
    </div>
  );
}
