import { H, MIDDLE, W } from "./geometry";

/** A drawing that moves. Lengths are in units of the frame, times in seconds. */
export interface Toy {
  /** Moves everything on. Returns false once nothing moves any more. */
  step(dt: number): boolean;
  /** `unit` is one unit of the frame in CSS pixels, for parts that are elements of their own. */
  draw(ctx: CanvasRenderingContext2D, unit: number): void;
  /** A mouse is over the drawing, or no longer. */
  point?(x: number, y: number): void;
  leave?(): void;
  /** A finger or the mouse button goes down, and up again. */
  press?(x: number, y: number): void;
  release?(): void;
}

/** A value that is pulled to `to` and overshoots a little, like anything on a spring. */
export class Spring {
  speed = 0;
  to: number;
  constructor(
    public at: number,
    private pull: number,
    private brake: number,
  ) {
    this.to = at;
  }
  /** Returns whether it still moves. */
  step(dt: number, near = 0.05): boolean {
    this.speed += ((this.to - this.at) * this.pull - this.speed * this.brake) * dt;
    this.at += this.speed * dt;
    if (Math.abs(this.to - this.at) > near || Math.abs(this.speed) > near * 8) return true;
    this.at = this.to;
    this.speed = 0;
    return false;
  }
}

/** Fills the "U" and keeps everything drawn afterwards inside it. */
export function fillCup(ctx: CanvasRenderingContext2D, color: string) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, MIDDLE.y);
  ctx.arc(MIDDLE.x, MIDDLE.y, W / 2, Math.PI, 0, true);
  ctx.lineTo(W, 0);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.clip();
}

export interface Stage {
  /** Starts the clock if it stands still. */
  wake(): void;
  stop(): void;
}

/**
 * Puts a canvas over the finished picture and lets the toy move on it. The
 * clock only runs while something moves and the drawing is on the screen.
 */
export function mount(tile: HTMLElement, toy: Toy): Stage | null {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  let unit = 0;
  let request = 0;
  let last = 0;
  let onScreen = false;

  const draw = () => {
    ctx.save();
    ctx.setTransform(canvas.width / W, 0, 0, canvas.width / W, 0, 0);
    ctx.clearRect(0, 0, W, H);
    toy.draw(ctx, unit);
    ctx.restore();
  };
  const tick = (now: number) => {
    // After a pause (another tab, a slow frame) the time that was lost stays
    // lost. Below zero: a frame counts from its start, which is before the
    // event that woke the clock up.
    const passed = Math.max(0, Math.min(now - last, 50)) / 1000;
    last = now;
    // Equal parts of the frame rather than fixed steps: nothing trembles.
    const parts = Math.max(1, Math.ceil(passed * 120));
    let moving = passed === 0;
    for (let i = 0; i < parts && passed > 0; i++) moving = toy.step(passed / parts);
    draw();
    request = moving && onScreen ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => {
    if (request || !onScreen) return;
    last = performance.now();
    request = requestAnimationFrame(tick);
  };

  const sizes = new ResizeObserver(() => {
    unit = tile.clientWidth / W;
    // More than two dots per pixel cannot be told apart in a moving picture.
    const width = Math.round(tile.clientWidth * Math.min(window.devicePixelRatio || 1, 2));
    if (!width || width === canvas.width) return;
    canvas.width = width;
    canvas.height = Math.round((width * H) / W);
    draw();
  });
  const seen = new IntersectionObserver(([entry]) => {
    onScreen = !!entry?.isIntersecting;
    if (onScreen) wake();
  });

  const at = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    return [((event.clientX - box.left) / box.width) * W, ((event.clientY - box.top) / box.width) * W] as const;
  };
  const listeners = new AbortController();
  const on = (name: "pointermove" | "pointerleave" | "pointerdown" | "pointerup" | "pointercancel", act: (event: PointerEvent) => void) =>
    tile.addEventListener(
      name,
      (event) => {
        act(event);
        wake();
      },
      { signal: listeners.signal, passive: true },
    );
  on("pointermove", (event) => event.pointerType === "mouse" && toy.point?.(...at(event)));
  on("pointerdown", (event) => event.button === 0 && toy.press?.(...at(event)));
  on("pointerup", () => toy.release?.());
  on("pointercancel", () => toy.release?.());
  on("pointerleave", () => {
    toy.release?.();
    toy.leave?.();
  });

  tile.append(canvas);
  tile.dataset.live = "";
  sizes.observe(tile);
  seen.observe(tile);
  return {
    wake,
    stop() {
      cancelAnimationFrame(request);
      listeners.abort();
      sizes.disconnect();
      seen.disconnect();
      canvas.remove();
      delete tile.dataset.live;
    },
  };
}
