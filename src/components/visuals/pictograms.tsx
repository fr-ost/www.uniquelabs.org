import {
  BALL_R,
  BRICK,
  COLORS,
  CORE_R,
  H,
  heightAt,
  LAST,
  MIDDLE,
  MOMENTS,
  RING_WIDTH,
  RINGS,
  rowTop,
  trailStrength,
  W,
  WALL,
} from "@/components/visuals/toys/geometry";
import { cn } from "@/lib/utils";

/**
 * Three pictures for the three things we do, each inside the "U" of the logo:
 * bricks fill it, the ball leaves it, rings grow in it.
 *
 * This is the finished picture. In the browser the drawings come to life when
 * somebody gets to them (visuals/toys): they play once, and answer to the mouse
 * and to taps. Without scripts, on paper, and for people who prefer no motion
 * it stays at this.
 */
export type PictogramKind = "build" | "launch" | "grow";

function Build() {
  return (
    <>
      {WALL.map(({ row, x }, i) => (
        <rect key={i} x={x} y={rowTop(row)} width={BRICK.w} height={BRICK.h} rx={BRICK.r} className={i === WALL.length - 1 ? "fill-signal" : "fill-paper"} />
      ))}
      {/* The wall has the colour of the page: a dark rim keeps the "U" in one piece. */}
      <path d={`M0 -5V${MIDDLE.y}a${W / 2} ${W / 2} 0 0 0 ${W} 0V-5`} className="stroke-ink" strokeWidth="14" />
    </>
  );
}

function Launch() {
  return (
    <>
      {MOMENTS.map((t) => (
        <circle key={t} cx={W / 2} cy={heightAt(t)} r={BALL_R} fill={COLORS.trail} fillOpacity={trailStrength(t)} />
      ))}
      <circle cx={W / 2} cy={heightAt(LAST)} r={BALL_R} className="fill-ink" />
    </>
  );
}

function Grow() {
  return (
    <>
      {RINGS.map((r) => (
        <path key={r} d={`M${W / 2 - r} -10V${MIDDLE.y}a${r} ${r} 0 0 0 ${2 * r} 0V-10`} className="stroke-ink" strokeWidth={RING_WIDTH} />
      ))}
      <circle cx={MIDDLE.x} cy={MIDDLE.y} r={CORE_R} className="fill-signal" />
    </>
  );
}

const PICTURES = { build: Build, launch: Launch, grow: Grow };
const TILES: Record<PictogramKind, string> = { build: "bg-ink", launch: "bg-signal", grow: "bg-[#dfdfe6]" };

export function Pictogram({ kind, className }: { kind: PictogramKind; className?: string }) {
  const Picture = PICTURES[kind];
  return (
    <div aria-hidden data-toy={kind} className={cn("toy", className)}>
      <div className={cn("u-shape overflow-hidden", TILES[kind])} style={{ "--u": H / W } as React.CSSProperties}>
        <svg viewBox={`0 0 ${W} ${H}`} fill="none" className="h-full w-full">
          <Picture />
        </svg>
      </div>
    </div>
  );
}
