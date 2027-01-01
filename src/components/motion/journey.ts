import { roll } from "./numbers";

/** How fast the ball falls, in pixels per second². */
const GRAVITY = 2100;

/**
 * The ball of the timeline on the home page. It jumps back to the first year
 * and bounces through the years to today, exactly along the dotted line. When
 * somebody points at a year, it goes there.
 */
export function playJourney(root: HTMLElement): () => void {
  const ball = root.querySelector<HTMLElement>("[data-ball]");
  const years = [...root.querySelectorAll<HTMLElement>("[data-hop]")];
  const today = years.length - 1;
  if (!ball || today < 1) return () => {};
  let at = today;
  let wanted = today;
  let moving: Animation | null = null;
  const timers = new Set<number>();

  /** Along the dotted line from `at` to `to`, or there in one jump. */
  const travel = (to: number, inOneJump: boolean, slow: boolean) => {
    const column = root.clientWidth / years.length;
    const step = Math.sign(to - at);
    const frames: Array<{ time: number; x: number; y: number; flat: number }> = [];
    let time = 0;
    for (let from = at; from !== to; ) {
      const next = inOneJump ? to : from + step;
      const high = inOneJump ? 128 : Number(years[Math.max(from, next)]!.dataset.hop);
      const whole = 2 * Math.sqrt((2 * high) / GRAVITY) * (slow ? 1.12 : 0.8);
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        frames.push({ time: time + t * whole, x: (from + (next - from) * t - to) * column, y: -4 * high * t * (1 - t), flat: 0 });
      }
      time += whole;
      land(next, time, next > from);
      from = next;
      time += 0.05;
      frames.push({ time, x: (from - to) * column, y: 0, flat: 0.26 });
    }
    time += 0.12;
    frames.push({ time, x: 0, y: 0, flat: 0 });
    at = to;
    ball.style.left = `${(to * 100) / years.length}%`;
    moving = ball.animate(
      frames.map(({ time: t, x, y, flat }) => ({ offset: t / time, transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)scale(${1 + flat},${1 - flat})` })),
      time * 1000,
    );
    return moving.finished;
  };
  /** A year gives way under the ball. On the way to today it also turns over from the year before. */
  const land = (index: number, time: number, forward: boolean) => {
    const number = years[index]!.querySelector<HTMLElement>("[data-roll]");
    if (number && forward) {
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        roll(number);
      }, time * 1000);
      timers.add(timer);
    }
    years[index]!.animate([{ transform: "none" }, { transform: "translateY(9px)", easing: "cubic-bezier(0.3, 1.6, 0.5, 1)" }, { transform: "none" }], { delay: time * 1000, duration: 420 });
  };

  const go = async (to: number) => {
    wanted = to;
    if (moving) return;
    try {
      while (at !== wanted) await travel(wanted, false, false);
    } catch {
      // Stopped, because the visitor went to another page.
      return;
    }
    moving = null;
  };
  const seen = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return;
      seen.disconnect();
      if (moving || at !== today) return;
      travel(0, true, true)
        .then(() => travel(today, false, true))
        .then(() => {
          moving = null;
          return go(wanted);
        })
        .catch(() => {});
    },
    { threshold: 1, rootMargin: "0px 0px -8% 0px" },
  );
  // The drawing only exists on wide screens. On phones the ball sticks to the middle of the screen (journey-preview.tsx).
  if (ball.offsetWidth) seen.observe(ball.parentElement!);

  const onPoint = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || !ball.offsetWidth) return;
    const year = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-year]") : null;
    void go(event.type === "pointerleave" || !year ? today : Number(year.dataset.year));
  };
  root.addEventListener("pointerover", onPoint, { passive: true });
  root.addEventListener("pointerleave", onPoint, { passive: true });
  return () => {
    seen.disconnect();
    root.removeEventListener("pointerover", onPoint);
    root.removeEventListener("pointerleave", onPoint);
    timers.forEach((timer) => window.clearTimeout(timer));
    moving?.cancel();
  };
}
