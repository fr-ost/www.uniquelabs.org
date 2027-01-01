import { BRICK, COLORS, H, MIDDLE, ROW, ROWS, rowSlots, rowTop, W, WALL } from "./geometry";
import { fillCup, Spring, type Toy } from "./stage";

const GRAVITY = 1750;
/** Bricks closer than this to the mouse make room for it. */
const REACH = 52;

interface Brick {
  row: number;
  x: number;
  /** How far above its place it still is, how fast it falls, and when it starts. */
  up: number;
  v: number;
  wait: number;
  landed: boolean;
  /** Pushed aside by the mouse or by a brick that lands. */
  dx: number;
  dy: number;
  vx: number;
  vy: number;
  /** 1 while the mouse is right on it. */
  near: number;
  /** From the colour of the wall (0) to orange (1). */
  heat: number;
}

const SHADES = Array.from({ length: 21 }, (_, i) => {
  const mix = (from: number, to: number) => Math.round(from + ((to - from) * i) / 20);
  return `rgb(${mix(245, 255)},${mix(245, 107)},${mix(247, 53)})`;
});

export interface BuildToy extends Toy {
  /** Takes the wall down, as long as nobody sees it. */
  clear(): void;
  /** Builds the whole wall from nothing. */
  rain(): void;
  /** Lays the next brick. A full row sinks into the ground and makes room for another one. */
  lay(): void;
}

/** A wall that builds itself. `onLand` is called when the orange brick, the last one, has landed. */
export function build(onLand: () => void): BuildToy {
  const place = (row: number, x: number, up = 0, wait = 0): Brick => ({
    row, x, up, wait, v: 0, landed: up === 0, dx: 0, dy: 0, vx: 0, vy: 0, near: 0, heat: 0,
  });
  let bricks = WALL.map(({ row, x }) => place(row, x));
  let newest = bricks.at(-1)!;
  newest.heat = 1;
  let row = ROWS - 1;
  let next = 3;
  const sunk = new Spring(0, 190, 21);
  let hand: { x: number; y: number } | null = null;

  const top = (brick: Brick) => rowTop(brick.row) + sunk.at - brick.up;

  /** A landing brick shakes the ones around it. */
  const thump = (from: Brick) => {
    const strength = from === newest ? 0.2 : 0.07;
    for (const other of bricks) {
      if (other === from || !other.landed) continue;
      const far = Math.hypot(other.x - from.x, (other.row - from.row) * ROW) / 110;
      if (far < 1) other.vy += from.v * strength * (1 - far);
    }
  };

  return {
    clear() {
      for (const brick of bricks) Object.assign(brick, { up: H + 40, wait: Infinity, landed: false });
    },
    rain() {
      bricks.forEach((brick, i) => {
        // From left to right, the next row starting before the last one is done.
        const turn = brick.row * 4 + (brick.x + 25) / 50;
        const last = i === bricks.length - 1;
        Object.assign(brick, { up: rowTop(brick.row) + 40, v: 0, wait: turn * 0.042 + (last ? 0.22 : 0), landed: false });
      });
    },
    lay() {
      let slots = rowSlots(row);
      if (next >= slots.length) {
        row++;
        next = 0;
        slots = rowSlots(row);
      }
      newest = place(row, slots[next++]!, rowTop(ROWS - 1) + 60);
      newest.heat = 1;
      bricks.push(newest);
    },
    point(x, y) {
      hand = { x, y };
    },
    leave() {
      hand = null;
    },
    press(x, y) {
      // The wall gives way where it is hit, and answers with another brick.
      for (const brick of bricks) {
        const dx = brick.x + BRICK.w / 2 - x;
        const dy = top(brick) + BRICK.h / 2 - y;
        const far = Math.hypot(dx, dy) || 1;
        const push = 330 * Math.max(0, 1 - far / 80);
        brick.vx += (dx / far) * push;
        brick.vy += (dy / far) * push;
      }
      this.lay();
    },

    step(dt) {
      let moving = false;
      for (const brick of bricks) {
        if (brick.wait > 0) {
          brick.wait -= dt;
          moving ||= brick.wait < Infinity;
          continue;
        }
        if (brick.up > 0 || brick.v) {
          moving = true;
          brick.v += GRAVITY * dt;
          brick.up -= brick.v * dt;
          if (brick.up <= 0) {
            if (!brick.landed) {
              brick.landed = true;
              thump(brick);
              if (brick === newest) {
                onLand();
                // The row is full: the wall sinks by one row.
                if (next >= rowSlots(row).length) sunk.to = (row - ROWS + 2) * ROW;
              }
            }
            brick.v = brick.v > 170 ? brick.v * -0.2 : 0;
            brick.up = brick.v ? 1e-3 : 0;
          }
        }

        let near = 0;
        let fx = brick.dx * -260 - brick.vx * 17;
        let fy = brick.dy * -260 - brick.vy * 17;
        if (hand) {
          const dx = brick.x + BRICK.w / 2 - hand.x;
          const dy = top(brick) + BRICK.h / 2 - hand.y;
          const far = Math.hypot(dx, dy) || 1;
          near = Math.max(0, 1 - far / REACH);
          fx += (dx / far) * near * 5200;
          fy += (dy / far) * near * 5200;
        }
        brick.vx += fx * dt;
        brick.vy += fy * dt;
        brick.dx += brick.vx * dt;
        brick.dy += brick.vy * dt;
        brick.near += (near - brick.near) * Math.min(1, 14 * dt);
        const heat = brick === newest ? 1 : Math.min(1, near * 1.6);
        // Glows at once and cools down slowly.
        brick.heat += (heat - brick.heat) * Math.min(1, (heat > brick.heat ? 16 : 2.6) * dt);
        moving ||= Math.abs(brick.vx) + Math.abs(brick.vy) > 0.6 || Math.abs(heat - brick.heat) > 0.02 || Math.abs(near - brick.near) > 0.01;
      }
      if (sunk.step(dt)) moving = true;
      else if (sunk.at) bricks = bricks.filter((brick) => rowTop(brick.row) + sunk.at < H);
      return moving;
    },

    draw(ctx) {
      fillCup(ctx, COLORS.ink);
      for (const brick of bricks) {
        const size = 1 - 0.3 * brick.near;
        const w = BRICK.w * size;
        const h = BRICK.h * size;
        const x = brick.x + brick.dx + (BRICK.w - w) / 2;
        const y = top(brick) + brick.dy + (BRICK.h - h) / 2;
        if (y > H || y + h < 0) continue;
        ctx.fillStyle = SHADES[Math.round(Math.max(0, Math.min(1, brick.heat)) * 20)]!;
        ctx.beginPath();
        ctx.moveTo(x + BRICK.r, y);
        ctx.arcTo(x + w, y, x + w, y + h, BRICK.r);
        ctx.arcTo(x + w, y + h, x, y + h, BRICK.r);
        ctx.arcTo(x, y + h, x, y, BRICK.r);
        ctx.arcTo(x, y, x + w, y, BRICK.r);
        ctx.fill();
      }
      // The rim, see pictograms.tsx.
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.lineTo(0, MIDDLE.y);
      ctx.arc(MIDDLE.x, MIDDLE.y, W / 2, Math.PI, 0, true);
      ctx.lineTo(W, -5);
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 14;
      ctx.stroke();
    },
  };
}
