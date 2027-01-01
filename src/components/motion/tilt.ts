/** How far a picture leans, in degrees. Larger ones lean less, so that their edges do not move further. */
const most = (width: number) => 7 * Math.min(1, 420 / width);

/** Pictures lean towards the mouse, as if they were lying on a ball. */
export function tiltPictures(): () => void {
  /** One clock per picture, only while it moves. */
  const leaning = new Map<HTMLElement, { x: number; y: number; vx: number; vy: number; toX: number; toY: number; up: number; toUp: number; last: number }>();
  let request = 0;

  const tick = (now: number) => {
    for (const [picture, lean] of leaning) {
      const dt = Math.max(0, Math.min(now - lean.last, 40)) / 1000;
      lean.last = now;
      for (let i = 0; i < 2; i++) {
        lean.vx += ((lean.toX - lean.x) * 130 - lean.vx * 15) * (dt / 2);
        lean.vy += ((lean.toY - lean.y) * 130 - lean.vy * 15) * (dt / 2);
        lean.x += lean.vx * (dt / 2);
        lean.y += lean.vy * (dt / 2);
      }
      lean.up += (lean.toUp - lean.up) * Math.min(1, dt * 9);
      const moving = Math.abs(lean.toX - lean.x) + Math.abs(lean.toY - lean.y) + Math.abs(lean.toUp - lean.up) * 9 > 0.03 || Math.abs(lean.vx) + Math.abs(lean.vy) > 0.2;
      if (!moving && lean.toUp === 0) {
        picture.style.transform = "";
        picture.style.willChange = "";
        leaning.delete(picture);
        continue;
      }
      picture.style.transform = `perspective(1100px) rotateX(${lean.x.toFixed(2)}deg) rotateY(${lean.y.toFixed(2)}deg) scale(${(1 + 0.018 * lean.up).toFixed(4)})`;
      if (!moving) lean.last = Infinity;
    }
    request = [...leaning.values()].some((lean) => lean.last < Infinity) ? requestAnimationFrame(tick) : 0;
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    const card = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-tilt]") : null;
    const over = card?.querySelector<HTMLElement>("[data-tilt-part]") ?? card;
    for (const [picture, lean] of leaning) {
      if (picture === over || lean.toUp === 0) continue;
      Object.assign(lean, { toX: 0, toY: 0, toUp: 0, last: Math.min(lean.last, performance.now()) });
    }
    if (over) {
      const box = card!.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, ((event.clientX - box.left) / box.width) * 2 - 1));
      const y = Math.max(-1, Math.min(1, ((event.clientY - box.top) / box.height) * 2 - 1));
      let lean = leaning.get(over);
      if (!lean) {
        lean = { x: 0, y: 0, vx: 0, vy: 0, toX: 0, toY: 0, up: 0, toUp: 1, last: performance.now() };
        leaning.set(over, lean);
        over.style.willChange = "transform";
      }
      const angle = most(box.width);
      Object.assign(lean, { toX: -y * angle * 0.7, toY: x * angle, toUp: 1, last: Math.min(lean.last, performance.now()) });
    }
    if (leaning.size > 0 && !request) request = requestAnimationFrame(tick);
  };
  document.addEventListener("pointermove", onMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", onMove);
  return () => {
    document.removeEventListener("pointermove", onMove);
    document.documentElement.removeEventListener("pointerleave", onMove);
    cancelAnimationFrame(request);
    for (const picture of leaning.keys()) picture.style.transform = picture.style.willChange = "";
    leaning.clear();
  };
}
