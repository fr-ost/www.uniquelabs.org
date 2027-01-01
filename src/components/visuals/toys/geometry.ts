/**
 * The measures of the three drawings (Build, Launch, Grow). The finished
 * picture from the server (pictograms.tsx) and the moving one in the browser
 * (build.ts, launch.ts, grow.ts) both use them, so one can take the place of
 * the other without anybody noticing.
 */

/** The frame: the "U" of the logo, 200 units wide. */
export const W = 200;
export const H = 224;
/** The middle of the round bottom. */
export const MIDDLE = { x: W / 2, y: H - W / 2 } as const;

export const COLORS = { ink: "#0d0d10", paper: "#f5f5f7", signal: "#ff6b35", trail: "#d9501c", stone: "#dfdfe6" } as const;

/* ---- Build: a wall ---- */

export const BRICK = { w: 45, h: 23, r: 4, gap: 5 } as const;
/** From one row to the next. */
export const ROW = BRICK.h + BRICK.gap;
/** Rows in the frame. The last one is not finished yet. */
export const ROWS = 6;

export const rowTop = (row: number) => H - 4 - (row + 1) * ROW;
/** The left edges of the bricks in a row that can be seen. Every second row is shifted by half a brick. */
export const rowSlots = (row: number) =>
  row % 2 ? [0, 1, 2, 3, 4].map((i) => (i - 0.5) * BRICK.w + i * BRICK.gap) : [0, 1, 2, 3].map((i) => -4 + i * (BRICK.w + BRICK.gap));

/** The wall as drawn: which bricks are there, and which one was laid last. */
export const WALL = Array.from({ length: ROWS }, (_, row) => rowSlots(row).map((x, i) => ({ row, x, i })))
  .flat()
  .filter((brick) => brick.row < ROWS - 1 || brick.i < 3);

/* ---- Launch: a ball that takes off ---- */

export const BALL_R = 27;
/** The same ball at equal moments: the gaps widen because it speeds up. */
export const heightAt = (t: number) => 196 - 5.7 * t * t;
/** The last moment is the ball itself, the ones before are its trail. */
export const MOMENTS = [0, 1, 2, 3, 4] as const;
export const LAST = 5;
export const trailStrength = (t: number) => 0.28 + t * 0.14;

/* ---- Grow: rings around a ball ---- */

export const RINGS = [81, 57, 33] as const;
export const RING_STEP = 24;
export const RING_WIDTH = 12;
export const CORE_R = 15;
