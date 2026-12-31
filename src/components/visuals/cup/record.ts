import { RATE, speed, step, type Coin } from "./physics";

/**
 * Runs the fall once, at build time, and writes it down as CSS keyframes. The
 * browser then only plays back `transform` animations: they start with the
 * first paint, need no script and never touch the layout.
 */

/** Decides how the coins tumble. This one gives a quick fall and a level heap. */
export const SEED = 34;

const RADII = [2.05, 1.75, 1.9, 1.6, 1.85];
/** Where the coins enter, above the cup, and how fast they already are there. */
const START_Y = -14;
const START_SPEED = 26;
const FIRST_COIN = 0.05;
const NEXT_COIN = 0.07;

export interface RecordedCoin {
  /** Where the coin comes to rest. */
  x: number;
  y: number;
  r: number;
  /** Tilt at rest, in degrees. */
  tilt: number;
  keyframes: string;
}

/** The same numbers every time, so that every build gives the same picture. */
function numbers(seed: number) {
  let state = seed >>> 0;
  return () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
}

type Frame = [time: number, x: number, y: number, turn: number];

const css = ([time, x, y, turn]: Frame, ease = "") =>
  `${+(time * 100).toFixed(1)}%{transform:translate(${Math.round(x)}%,${Math.round(y)}%)rotate(${Math.round(turn)}deg)${ease}}`;

/** The frames a straight line between their neighbours cannot replace. */
function corners(frames: Frame[], from: number, to: number, keep: number[]) {
  const a = frames[from]!;
  const b = frames[to]!;
  let worst = 1;
  let at = -1;
  for (let i = from + 1; i < to; i++) {
    const f = frames[i]!;
    const part = (f[0] - a[0]) / (b[0] - a[0]);
    // 4% of a coin is about 3 pixels.
    const off = Math.max(Math.abs(f[1] - a[1] - part * (b[1] - a[1])) / 4, Math.abs(f[2] - a[2] - part * (b[2] - a[2])) / 4, Math.abs(f[3] - a[3] - part * (b[3] - a[3])) / 9);
    if (off > worst) {
      worst = off;
      at = i;
    }
  }
  if (at < 0) return;
  corners(frames, from, at, keep);
  keep.push(at);
  corners(frames, at, to, keep);
}

export function recordDrop(count: number, seed: number): { coins: RecordedCoin[]; seconds: number } {
  const random = numbers(seed);
  const coins: Coin[] = Array.from({ length: count }, (_, i) => ({
    r: RADII[i % RADII.length]!,
    x: 14.6 + random() * 9.6,
    y: START_Y,
    a: 0,
    vx: (random() - 0.5) * 10,
    vy: START_SPEED,
    va: (random() - 0.5) * 8,
    wait: FIRST_COIN + i * NEXT_COIN,
    touched: false,
  }));

  // Every second step is written down.
  const rate = RATE / 2;
  const log = coins.map((c) => [[c.x, c.y, c.a] as const]);
  const released = coins.map((c) => Math.ceil(c.wait * rate));
  const landed = coins.map(() => 0);
  let frame = 0;
  for (let still = 0; still < 12 && frame < 600; ) {
    step(coins);
    step(coins);
    frame++;
    coins.forEach((c, i) => {
      log[i]!.push([c.x, c.y, c.a]);
      if (c.touched && !landed[i]) landed[i] = frame;
    });
    still = speed(coins) < 0.4 ? still + 1 : 0;
  }

  return {
    seconds: frame / rate,
    coins: coins.map((c, i) => {
      const tilt = Math.round((random() - 0.5) * 36);
      const width = 2 * c.r;
      const frames = log[i]!.map(([x, y, a], t): Frame => [t / frame, ((x - c.x) / width) * 100, ((y - c.y) / width) * 100, ((a - c.a) * 180) / Math.PI + tilt]);
      const start = released[i]!;
      const land = Math.min(landed[i] || frame, frame);
      const keep: number[] = [];
      corners(frames, land, frame, keep);
      // Until it lands a coin only falls. That is a parabola, and one cubic
      // Bézier curve draws it exactly.
      const begin = frames[start]!;
      const end = frames[land]!;
      const time = (land - start) / rate;
      const q = (START_SPEED * time) / (2 * ((end[2] - begin[2]) / 100) * width);
      const ease = `;animation-timing-function:cubic-bezier(.333,${((2 * q) / 3).toFixed(3)},.667,${((1 + 2 * q) / 3).toFixed(3)})`;
      const keyframes = css(begin, ease).replace(/^[\d.]+%/, `0%,${+(begin[0] * 100).toFixed(1)}%`) + css(end) + keep.map((k) => css(frames[k]!)).join("");
      return { x: c.x, y: c.y, r: c.r, tilt, keyframes };
    }),
  };
}
