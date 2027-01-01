/** The large name at the end of every page: letters jump under the mouse and in a wave when somebody gets there. */
export function wakeLetters(name: HTMLElement): () => void {
  const letters = [...name.querySelectorAll<HTMLElement>("[data-letter]")];

  const jump = (letter: HTMLElement | undefined, high: number, delay = 0) => {
    if (!letter || letter.getAnimations().length > 0) return;
    const frames = Array.from({ length: 9 }, (_, i) => {
      const t = i / 8;
      return { offset: 0.1 + t * 0.62, transform: `translateY(${(-4 * high * t * (1 - t)).toFixed(3)}em)` };
    });
    letter.animate(
      [
        { offset: 0, transform: "none" },
        { offset: 0.1, transform: "scale(1.05,0.93)" },
        ...frames.slice(1, -1),
        { offset: 0.72, transform: "scale(1.06,0.92)" },
        { offset: 0.86, transform: "translateY(-0.02em)scale(0.99,1.01)" },
        { offset: 1, transform: "none" },
      ],
      { duration: 460 + high * 1100, delay, fill: "backwards" },
    );
    // The dot of the "i" is the ball: it jumps higher, and comes down later.
    if (letter.classList.contains("giant-i"))
      letter.animate(
        [
          { transform: "none", easing: "cubic-bezier(0.333, 0.667, 0.667, 1)" },
          { offset: 0.45, transform: "translateY(-160%)", easing: "cubic-bezier(0.333, 0, 0.667, 0.333)" },
          { offset: 0.8, transform: "scale(1.2,0.75)", easing: "ease-out" },
          { offset: 0.9, transform: "translateY(-14%)" },
          { transform: "none" },
        ],
        { duration: 980, delay: delay + 40, pseudoElement: "::before" },
      );
  };
  const wave = (from: number) => letters.forEach((letter, i) => jump(letter, 0.1 + 0.06 / (1 + Math.abs(i - from) / 3), Math.abs(i - from) * 48));

  const seen = new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting) wave(0);
    },
    { threshold: 0.8 },
  );
  seen.observe(name);
  const onPoint = (event: PointerEvent) => {
    const at = letters.indexOf((event.target as Element).closest<HTMLElement>("[data-letter]")!);
    if (at < 0) return;
    if (event.type === "pointerdown") return wave(at);
    if (event.pointerType !== "mouse") return;
    jump(letters[at], 0.15);
    jump(letters[at - 1], 0.05, 50);
    jump(letters[at + 1], 0.05, 50);
  };
  name.addEventListener("pointerover", onPoint, { passive: true });
  name.addEventListener("pointerdown", onPoint, { passive: true });
  return () => {
    seen.disconnect();
    name.removeEventListener("pointerover", onPoint);
    name.removeEventListener("pointerdown", onPoint);
  };
}
