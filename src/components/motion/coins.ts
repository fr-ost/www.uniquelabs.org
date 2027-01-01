/** Throws a coin up. It spins, and lands where it was. Without room above it, it spins where it lies. */
export function toss(coin: Element, high = 1): void {
  if (coin.getAnimations().some((animation) => animation.id === "toss")) return;
  const steps = 14;
  const frames = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    // Never quite edge-on: a coin has a thickness, too.
    const face = Math.max(0.08, Math.abs(Math.cos(t * 2 * Math.PI)));
    return { offset: t * 0.8, transform: `translateY(${(-400 * high * t * (1 - t)).toFixed(1)}%)rotate(${(14 * high * Math.sin(t * Math.PI)).toFixed(1)}deg)scaleX(${face.toFixed(3)})` };
  });
  const animation = coin.animate(
    [...frames, { offset: 0.9, transform: `translateY(${-12 * high}%)` }, { offset: 1, transform: "none" }],
    { duration: 600 + 160 * high },
  );
  animation.id = "toss";
}

/** The logos on /partnerships are cut off at the edge of their tile (.pt-list in globals.css), so they stay in it. */
const height = (coin: Element) => (coin.matches(".pt-logo") ? 0.12 : 1);

/** Coins jump once when they come onto the screen, like a wave from left to right, and when somebody points at them. */
export function wakeCoins(coins: Element[], links: string): () => void {
  const timers = new Set<number>();
  const seen = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target, boundingClientRect: box } of entries) {
        if (!isIntersecting) continue;
        const timer = window.setTimeout(() => {
          timers.delete(timer);
          toss(target, height(target) * (0.8 + Math.random() * 0.4));
        }, 90 + (box.left / window.innerWidth) * 420 + Math.random() * 160);
        timers.add(timer);
      }
    },
    { rootMargin: "0px 0px -8% 0px" },
  );
  coins.forEach((coin) => seen.observe(coin));

  const onPoint = (event: PointerEvent) => {
    const link = event.pointerType === "mouse" && event.target instanceof Element ? event.target.closest(links) : null;
    const coin = link?.querySelector("img");
    if (coin && !(event.relatedTarget instanceof Node && link!.contains(event.relatedTarget))) toss(coin, height(coin) * 1.1);
  };
  document.addEventListener("pointerover", onPoint, { passive: true });
  return () => {
    seen.disconnect();
    timers.forEach((timer) => window.clearTimeout(timer));
    document.removeEventListener("pointerover", onPoint);
  };
}
