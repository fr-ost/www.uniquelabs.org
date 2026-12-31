/**
 * Coins falling into the cup of the logo mark.
 *
 * Units are those of the 40-unit logo grid (see components/brand/logo.tsx), so
 * the cup is exactly the "U" of the mark. The same few lines are used twice:
 * at build time to record the fall as CSS keyframes (`recordDrop`), and in the
 * browser when somebody plays with the coins (engine.ts).
 */

/** The part of the logo grid that the picture shows. */
export const VIEW = { x: 6, y: 5, w: 28.5, h: 30 } as const;

/** Inner walls and rims of the "U": arms are 5 wide, the bowl has an inner radius of 8. */
export const CUP = { left: 12, right: 28, leftRim: 6.5, rightRim: 17.25, bowlX: 20, bowlY: 21, bowlR: 8, arm: 5 } as const;

export interface Coin {
  r: number;
  x: number;
  y: number;
  /** Angle in radians. */
  a: number;
  vx: number;
  vy: number;
  va: number;
  /** Seconds until the coin is let go. */
  wait: number;
  touched: boolean;
}

/** Steps per second. Fewer would let fast coins pass through each other. */
export const RATE = 240;

const GRAVITY = 210;
const BOUNCE = 0.24;
const FRICTION = 0.35;
/** Coins may sink this far into each other: without it a heap never stops trembling. */
const SLOP = 0.012;

interface Contact {
  a: Coin;
  /** Null for the cup itself. */
  b: Coin | null;
  nx: number;
  ny: number;
  target: number;
  pushed: number;
  rubbed: number;
}

function touch(list: Contact[], a: Coin, b: Coin | null, nx: number, ny: number, depth: number) {
  if (depth <= 0) return;
  a.touched = true;
  if (b) b.touched = true;
  const speed = (a.vx - (b?.vx ?? 0)) * nx + (a.vy - (b?.vy ?? 0)) * ny;
  const target = (speed < -14 ? -BOUNCE * speed : 0) + Math.max(0, depth - SLOP) * 0.12 * RATE;
  list.push({ a, b, nx, ny, target, pushed: 0, rubbed: 0 });
}

function touchCup(list: Contact[], c: Coin) {
  if (c.y > CUP.bowlY) {
    const dx = c.x - CUP.bowlX;
    const dy = c.y - CUP.bowlY;
    const d = Math.hypot(dx, dy) || 1e-6;
    touch(list, c, null, -dx / d, -dy / d, d + c.r - CUP.bowlR);
    return;
  }
  for (const [from, to, rim] of [
    [CUP.left - CUP.arm, CUP.left, CUP.leftRim],
    [CUP.right, CUP.right + CUP.arm, CUP.rightRim],
  ] as const) {
    const dx = c.x - Math.min(Math.max(c.x, from), to);
    const dy = c.y - Math.max(c.y, rim);
    const d = Math.hypot(dx, dy);
    if (d > 1e-6) touch(list, c, null, dx / d, dy / d, c.r - d);
  }
}

/** Moves every coin on by one step. */
export function step(coins: Coin[]) {
  const dt = 1 / RATE;
  const falling = coins.filter((c) => (c.wait -= dt) <= 0);
  const contacts: Contact[] = [];
  falling.forEach((a, i) => {
    a.vy += GRAVITY * dt;
    touchCup(contacts, a);
    for (let j = i + 1; j < falling.length; j++) {
      const b = falling[j]!;
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const reach = a.r + b.r;
      if (Math.abs(dx) >= reach || Math.abs(dy) >= reach) continue;
      const d = Math.hypot(dx, dy) || 1e-6;
      touch(contacts, a, b, dx / d, dy / d, reach - d);
    }
  });

  // Every contact pushes its two coins apart and rubs them against each other.
  // A few rounds are enough for the whole heap to agree. A coin's mass is r²
  // and its inertia ½mr², which gives the factors 3 and 2 below.
  for (let round = 0; round < 8; round++) {
    for (const k of contacts) {
      const { a, b, nx, ny } = k;
      const ia = 1 / (a.r * a.r);
      const ib = b ? 1 / (b.r * b.r) : 0;
      const slide = () => {
        const x = a.vx + a.va * a.r * ny - (b ? b.vx - b.va * b.r * ny : 0);
        const y = a.vy - a.va * a.r * nx - (b ? b.vy + b.va * b.r * nx : 0);
        return [x * nx + y * ny, y * nx - x * ny] as const;
      };
      const push = Math.max(0, k.pushed + (k.target - slide()[0]) / (ia + ib)) - k.pushed;
      k.pushed += push;
      a.vx += push * ia * nx;
      a.vy += push * ia * ny;
      if (b) {
        b.vx -= push * ib * nx;
        b.vy -= push * ib * ny;
      }
      const most = FRICTION * k.pushed;
      const rub = Math.max(-most, Math.min(most, k.rubbed - slide()[1] / (3 * (ia + ib)))) - k.rubbed;
      k.rubbed += rub;
      a.vx -= rub * ia * ny;
      a.vy += rub * ia * nx;
      a.va -= (2 * rub * ia) / a.r;
      if (b) {
        b.vx += rub * ib * ny;
        b.vy -= rub * ib * nx;
        b.va -= (2 * rub * ib) / b.r;
      }
    }
  }

  for (const c of falling) {
    c.vx *= 1 - 0.35 * dt;
    c.va *= 1 - 1.2 * dt;
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.a += c.va * dt;
  }
}

/** The speed of the fastest coin. */
export const speed = (coins: Coin[]) => coins.reduce((most, c) => Math.max(most, c.wait > 0 ? Infinity : Math.hypot(c.vx, c.vy)), 0);
