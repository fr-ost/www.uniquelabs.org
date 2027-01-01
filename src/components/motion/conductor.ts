import { bounceBall } from "./closing-ball";
import { wakeCoins } from "./coins";
import { hopAlong } from "./headline-ball";
import { playJourney } from "./journey";
import { wakeLetters } from "./letters";
import { roll } from "./numbers";
import { tiltPictures } from "./tilt";

/** Calls `act` once for every element that comes onto the screen. */
function onArrival<T extends Element>(elements: Iterable<T>, act: (element: T) => void, rootMargin: string, threshold = 1): () => void {
  const seen = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        seen.unobserve(target);
        act(target as T);
      }
    },
    { rootMargin, threshold },
  );
  for (const element of elements) seen.observe(element);
  return () => seen.disconnect();
}

/** On wide screens the timeline of the home page is a drawing of its own, and its ball turns the years (journey.ts). */
const hasDrawing = (year: Element) => Boolean(year.closest("[data-journey]")?.querySelector<HTMLElement>("[data-ball]")?.offsetWidth);

/**
 * Sets everything on the page in motion that moves by itself or answers to the
 * visitor. Two rules keep it calm and fast: everything starts and ends in the
 * place it has in the finished page, and nothing moves for more than a few
 * seconds unless the visitor does something. Returns how to stop it.
 */
export function conduct(): () => void {
  const all = <T extends Element = HTMLElement>(selector: string) => [...document.querySelectorAll<T>(selector)];
  const stops: Array<() => void> = [];
  let gone = false;

  // The first headline of the home page waits until the coins have fallen.
  const falling = document.querySelector(".coins")?.getAnimations({ subtree: true }) ?? [];
  void Promise.allSettled(falling.filter((animation) => animation.playState === "running").map((animation) => animation.finished)).then(() => {
    if (gone) return;
    stops.push(onArrival(all(".stop"), hopAlong, "-8% 0px -14% 0px"));
    // And again whenever somebody points at a headline or taps it.
    const again = (event: PointerEvent | MouseEvent) => {
      if (event.type === "pointerover" && (event as PointerEvent).pointerType !== "mouse") return;
      const line = (event.target as Element).closest("h1, h2");
      const stop = line?.querySelector<HTMLElement>(".stop");
      if (stop && !(event.relatedTarget instanceof Node && line!.contains(event.relatedTarget))) hopAlong(stop);
    };
    document.addEventListener("pointerover", again, { passive: true });
    document.addEventListener("click", again);
    stops.push(() => {
      document.removeEventListener("pointerover", again);
      document.removeEventListener("click", again);
    });
  });
  stops.push(onArrival(all('[data-roll="true"]'), roll, "0px 0px -8% 0px"));
  // The years of a timeline wait for its ball, which is at 60% of the screen (.track in globals.css).
  stops.push(onArrival(all('.track ~ * [data-roll]:not([data-roll="true"])').filter((year) => !hasDrawing(year)), roll, "0px 0px -40% 0px"));
  stops.push(wakeCoins(all(".pw img, .pt-logo"), ".pw a, .pt"));
  stops.push(tiltPictures());
  all("[data-journey]").forEach((journey) => stops.push(playJourney(journey)));
  all("[data-letters]").forEach((name) => stops.push(wakeLetters(name)));
  all("[data-closing]").forEach((section) => stops.push(bounceBall(section)));

  // The drawings come with code of their own, fetched when somebody gets near them.
  const drawings = all("[data-toy]");
  if (drawings.length > 0) {
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        near.disconnect();
        void import("@/components/visuals/toys").then(({ bringToLife }) => {
          if (!gone) stops.push(bringToLife(drawings));
        });
      },
      { rootMargin: "100% 0px" },
    );
    drawings.forEach((drawing) => near.observe(drawing));
    stops.push(() => near.disconnect());
  }

  // On paper everything is in its finished place, also what is moving just now.
  const finish = () => {
    for (const animation of document.getAnimations()) if (animation.timeline === document.timeline) animation.finish();
  };
  window.addEventListener("beforeprint", finish);
  stops.push(() => window.removeEventListener("beforeprint", finish));

  return () => {
    gone = true;
    stops.forEach((stop) => stop());
  };
}
