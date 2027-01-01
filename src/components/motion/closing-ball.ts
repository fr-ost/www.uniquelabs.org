/** The ball of the large logo at the end of every page: it jumps when somebody points at a button beside it, or at the logo. */
export function bounceBall(section: HTMLElement): () => void {
  const ball = section.querySelector("circle");
  if (!ball) return () => {};
  let jumping: Animation | undefined;

  const jump = (high: number) => {
    if (jumping?.playState === "running") return;
    const up = "cubic-bezier(0.333, 0.667, 0.667, 1)";
    const down = "cubic-bezier(0.333, 0, 0.667, 0.333)";
    jumping = ball.animate(
      [
        { transform: "translateY(0)", easing: up },
        { offset: 0.36, transform: `translateY(${-high}px)`, easing: down },
        { offset: 0.72, transform: "translateY(0)", easing: up },
        { offset: 0.86, transform: `translateY(${-high * 0.16}px)`, easing: down },
        { transform: "translateY(0)" },
      ],
      // On top of the fall with the scroll (.move-mark in globals.css), wherever that is.
      { duration: 420 + high * 34, composite: "add" },
    );
  };
  const onPoint = (event: Event) => {
    const target = event.target as Element;
    if (target.closest(".btn")) jump(7);
    else if (target.closest(".move-mark")) jump(event.type === "click" ? 18 : 11);
  };
  section.addEventListener("pointerover", onPoint, { passive: true });
  section.addEventListener("focusin", onPoint);
  section.addEventListener("click", onPoint);
  return () => {
    section.removeEventListener("pointerover", onPoint);
    section.removeEventListener("focusin", onPoint);
    section.removeEventListener("click", onPoint);
    jumping?.cancel();
  };
}
