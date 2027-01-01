import { COLORS, CORE_R, H, MIDDLE, RING_STEP, RING_WIDTH, RINGS } from "./geometry";
import { fillCup, Spring, type Toy } from "./stage";

interface Ring {
  /** The first ring is 0, the next one to be born 1, … */
  born: number;
  x: Spring;
  y: Spring;
}

export interface GrowToy extends Toy {
  /** One ring more: all others make room for it. `push` is how hard it was hit from above. */
  play(push?: number): void;
}

/** A ring this large has left the frame. */
const GONE = RINGS[0] + RING_STEP;

/** From orange, when it leaves the ball, to the colour of the other rings. */
const ringColor = (grown: number) => {
  const mix = (from: number, to: number) => Math.round(from + (to - from) * Math.max(0, Math.min(1, grown)));
  return `rgb(${mix(255, 13)},${mix(107, 13)},${mix(53, 16)})`;
};

/** Rings that grow out of a ball. They hang from the top of the frame like rubber bands and follow the mouse. */
export function grow(): GrowToy {
  const smallest = RINGS.at(-1)!;
  const ring = (born: number): Ring => ({ born, x: new Spring(0, 0, 0), y: new Spring(0, 0, 0) });
  /** How many rings have grown since the start. */
  const age = new Spring(0, 74, 15.5);
  let rings = RINGS.map((_, i) => ring(i - RINGS.length + 1));
  const ball = { x: new Spring(0, 210, 13), y: new Spring(0, 210, 13), size: new Spring(1, 330, 14) };
  const radius = (one: Ring) => smallest + RING_STEP * (age.at - one.born);

  const pull = (x: number, y: number) => {
    ball.x.to = x;
    ball.y.to = y;
  };

  return {
    play(push = 260) {
      const born = Math.round(age.to) + 1;
      age.to = born;
      const next = ring(born);
      next.x.at = ball.x.at;
      next.y.at = ball.y.at;
      rings.push(next);
      ball.size.speed += 7;
      ball.y.speed += push;
    },
    point(x, y) {
      const dx = x - MIDDLE.x;
      const dy = y - MIDDLE.y;
      const far = Math.hypot(dx, dy) || 1;
      // Free near the middle, harder to stretch the further out.
      const reach = 40 * Math.tanh(far / 60);
      pull((dx / far) * reach, (dy / far) * reach);
    },
    leave() {
      pull(0, 0);
    },
    press() {
      this.play();
    },

    step(dt) {
      let moving = age.step(dt, 0.004);
      for (const spring of [ball.x, ball.y]) moving = spring.step(dt) || moving;
      moving = ball.size.step(dt, 0.004) || moving;
      for (const one of rings) {
        // The further out, the less a ring follows, and the later.
        const r = radius(one);
        const follow = Math.max(0, 1 - r / 104);
        for (const axis of ["x", "y"] as const) {
          const spring = one[axis];
          const to = ball[axis].at * follow;
          spring.speed += ((to - spring.at) * (330 - 2 * r) - spring.speed * 9) * dt;
          spring.at += spring.speed * dt;
          moving ||= Math.abs(to - spring.at) > 0.05 || Math.abs(spring.speed) > 0.5;
        }
      }
      rings = rings.filter((one) => radius(one) < GONE);
      return moving;
    },

    draw(ctx) {
      fillCup(ctx, COLORS.stone);
      for (const one of rings) {
        const r = radius(one);
        if (r < 1) continue;
        // On its way out a ring gets a little thinner, so that nothing of it stays at the edge.
        ctx.lineWidth = RING_WIDTH * (1 - 0.2 * Math.max(0, (r - RINGS[0]) / RING_STEP));
        const x = MIDDLE.x + one.x.at;
        const y = MIDDLE.y + one.y.at;
        ctx.strokeStyle = ringColor((r - smallest + RING_STEP) / RING_STEP);
        ctx.beginPath();
        // The arms bend, the round part keeps its shape.
        ctx.moveTo(MIDDLE.x - r, -10);
        ctx.bezierCurveTo(MIDDLE.x - r, y * 0.5, x - r, y * 0.42, x - r, y);
        ctx.arc(x, y, r, Math.PI, 0, true);
        ctx.bezierCurveTo(x + r, y * 0.42, MIDDLE.x + r, y * 0.5, MIDDLE.x + r, -10);
        ctx.stroke();
      }
      ctx.fillStyle = COLORS.signal;
      ctx.beginPath();
      ctx.arc(MIDDLE.x + ball.x.at, Math.min(H - CORE_R, MIDDLE.y + ball.y.at), CORE_R * Math.max(0, ball.size.at), 0, 7);
      ctx.fill();
    },
  };
}
