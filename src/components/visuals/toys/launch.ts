import { BALL_R, COLORS, CORE_R, heightAt, LAST, MOMENTS, trailStrength, W } from "./geometry";
import { fillCup, Spring, type Toy } from "./stage";

const GRAVITY = 1500;
/** Where the ball lies at the bottom of the "U". */
const FLOOR = heightAt(0);

export interface LaunchToy extends Toy {
  /** Pulls the ball down and lets it go. */
  play(): void;
  remove(): void;
}

/** Where a launched ball comes down, in units and seen from this drawing. */
export type Landing = { x: number; y: number };

/**
 * A ball that takes off. It is an element of its own, because it leaves the
 * frame. With a place to land it flies there and `onArrive` is called, without
 * one it falls back into its own cup.
 */
export function launch(tile: HTMLElement, landing: () => Landing | null, onArrive: () => void): LaunchToy {
  const element = document.createElement("i");
  element.className = "toy-ball";
  tile.append(element);

  let flying = false;
  let landingAt: Landing | null = null;
  let x = W / 2;
  let y = heightAt(LAST);
  let vx = 0;
  let vy = 0;
  let duration = 1;
  let flown = 0;
  /** Pulled down and about to be let go, and how strongly it was charged. */
  let armed = false;
  let holding = false;
  let charge = 0;
  let pointed = false;
  let rest = 0;
  /** How much of the trail is still to be seen, and the moments that were passed in this flight. */
  const trail: number[] = MOMENTS.map(() => 1);
  let passed = 0;

  /** The moment of the launch (see `heightAt`) at which the ball stands still. */
  const moment = new Spring(LAST, 330, 31);
  const squash = new Spring(0, 620, 21);
  const size = new Spring(1, 300, 19);
  const lean = new Spring(0, 120, 13);

  const settle = () => {
    moment.to = armed || holding ? 0 : pointed ? LAST - 0.32 : LAST;
  };
  const fire = () => {
    flying = true;
    armed = false;
    flown = 0;
    passed = 0;
    trail.fill(0);
    landingAt = landing();
    const above = landingAt ? 34 : 20 + 90 * charge;
    vy = -Math.sqrt(2 * GRAVITY * (FLOOR + above));
    const down = landingAt ? Math.sqrt((2 * (landingAt.y + above)) / GRAVITY) : 0;
    duration = -vy / GRAVITY + down;
    vx = landingAt ? (landingAt.x - W / 2) / duration : 0;
    x = W / 2;
    y = FLOOR;
    squash.to = 0;
    squash.speed = -6;
  };
  /** Back at the bottom, ready to go up into the picture again. */
  const refill = () => {
    flying = false;
    charge = 0;
    vx = vy = 0;
    x = W / 2;
    y = FLOOR;
    moment.at = moment.to = 0;
    moment.speed = 0;
    trail.fill(1);
    rest = 0.16;
  };

  return {
    play() {
      if (flying || armed || holding) return;
      armed = true;
      charge = 0.4;
      settle();
    },
    point(px) {
      pointed = true;
      lean.to = Math.max(-1, Math.min(1, (px - W / 2) / (W / 2))) * 10;
      if (!flying && !rest) settle();
    },
    leave() {
      pointed = false;
      lean.to = 0;
      if (!flying && !rest) settle();
    },
    press() {
      if (flying || armed) return;
      holding = true;
      charge = 0;
      settle();
    },
    release() {
      if (!holding) return;
      holding = false;
      armed = true;
      settle();
    },
    remove() {
      element.remove();
    },

    step(dt) {
      let moving = squash.step(dt, 0.002);
      moving = size.step(dt, 0.002) || moving;
      moving = lean.step(dt) || moving;
      if (flying) {
        flown += dt;
        vy += GRAVITY * dt;
        x += vx * dt;
        y += vy * dt;
        while (vy < 0 && passed < MOMENTS.length && y < heightAt(passed)) trail[passed++] = 1;
        for (let i = 0; i < trail.length; i++) trail[i] = Math.max(0, trail[i]! - 1.7 * dt);
        if (landingAt) {
          if (flown >= duration) {
            onArrive();
            refill();
            // A new ball grows in the empty cup.
            size.at = 0;
            size.speed = 0;
            rest = 0.34;
          }
        } else if (y >= FLOOR && vy > 0) {
          y = FLOOR;
          squash.speed += vy * 0.009;
          if (vy > 330) vy *= -0.42;
          else refill();
        }
        return true;
      }
      if (rest > 0) {
        rest -= dt;
        if (rest <= 0) {
          rest = 0;
          settle();
        }
        return true;
      }
      if (holding) {
        charge = Math.min(1, charge + dt / 0.8);
        squash.to = 0.1 + 0.24 * charge;
        moving = true;
      } else if (armed) {
        squash.to = 0.16;
        moving = true;
        if (moment.at < 0.4) fire();
      } else squash.to = 0;
      moving = moment.step(dt, 0.003) || moving;
      if (!flying) y = heightAt(Math.max(0, moment.at));
      return moving;
    },

    draw(ctx, unit) {
      fillCup(ctx, COLORS.signal);
      ctx.fillStyle = COLORS.trail;
      for (const t of MOMENTS) {
        ctx.globalAlpha = trailStrength(t) * trail[t]!;
        ctx.beginPath();
        // While the ball is pulled down, its trail folds up with it.
        ctx.arc(W / 2 + (flying ? 0 : lean.at * (t / LAST)), heightAt(flying ? t : Math.max(0, Math.min(t, moment.at))), BALL_R * (flying ? 1 : Math.min(1, size.at)), 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      const way = landingAt && flying ? Math.min(1, flown / duration) : 0;
      const stretch = flying ? Math.min(0.16, Math.abs(vy) / 5200) : 0;
      const scale = Math.max(0, size.at) * (1 + (CORE_R / BALL_R - 1) * way);
      const shake = holding && moment.at < 0.6 ? Math.sin(performance.now() / 16) * charge * 1.1 : 0;
      const tall = (1 - squash.at + stretch) * scale;
      const wide = (1 + squash.at * 0.75 - stretch * 0.7) * scale;
      const left = x + (flying ? 0 : lean.at) + shake;
      // The ball stands on its lowest point: squashed, it stays on the ground.
      const foot = y + BALL_R * (flying && landingAt ? 1 + (CORE_R / BALL_R - 1) * way : 1);
      element.style.transform = `translate(${(left * unit).toFixed(2)}px,${((foot - 2 * BALL_R) * unit).toFixed(2)}px)scale(${wide.toFixed(4)},${tall.toFixed(4)})`;
      const orange = way > 0.45;
      if (orange !== element.hasAttribute("data-orange")) element.toggleAttribute("data-orange", orange);
    },
  };
}
