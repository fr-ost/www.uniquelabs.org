import { cn } from "@/lib/utils";

/**
 * Three pictures for the three things we do, each inside the "U" of the logo:
 * bricks fill it, the ball leaves it, rings grow in it. While the picture
 * enters the screen the last brick, the ball and the rings move into place
 * (.move-* in globals.css).
 */
export type PictogramKind = "build" | "launch" | "grow";

const WIDTH = 200;
const HEIGHT = 224;

function Build() {
  const brick = { w: 45, h: 23, gap: 5 };
  const rows = Array.from({ length: 6 }, (_, row) => ({
    y: HEIGHT - 4 - (row + 1) * (brick.h + brick.gap),
    x: row % 2 ? -brick.w / 2 : -4,
    // The top row is not finished yet.
    count: row === 5 ? 2 : 6,
  }));
  return (
    <>
      <g className="fill-paper">
        {rows.map(({ x, y, count }) =>
          Array.from({ length: count }, (_, i) => <rect key={`${y}-${i}`} x={x + i * (brick.w + brick.gap)} y={y} width={brick.w} height={brick.h} rx="4" />),
        )}
      </g>
      <rect className="move-brick fill-signal" x={-brick.w / 2 + 2 * (brick.w + brick.gap)} y={rows[5]!.y} width={brick.w} height={brick.h} rx="4" />
    </>
  );
}

function Launch() {
  // The same ball at equal moments: the gaps widen because it speeds up.
  const moments = [0, 1, 2, 3, 4, 5].map((t) => 196 - 5.7 * t * t);
  return moments.map((y, t) => (
    <circle
      key={t}
      cx={WIDTH / 2}
      cy={y}
      r="27"
      className={cn("move-launch", t === 5 ? "fill-ink" : "fill-[#d9501c]")}
      fillOpacity={t === 5 ? 1 : 0.28 + t * 0.14}
      style={{ "--from": `${(196 - y).toFixed(1)}px` } as React.CSSProperties}
    />
  ));
}

function Grow() {
  // Around the middle of the round bottom, like the tile itself.
  const cy = HEIGHT - WIDTH / 2;
  return (
    <>
      {[81, 57, 33].map((r, i) => (
        <path
          key={r}
          // The arms start far above the frame, so that no end shows while the ring is small.
          d={`M${WIDTH / 2 - r} -240V${cy}a${r} ${r} 0 0 0 ${2 * r} 0V-240`}
          className="move-ring stroke-ink"
          strokeWidth="12"
          style={{ "--from": String(0.45 + i * 0.12), transformOrigin: `${WIDTH / 2}px ${cy}px` } as React.CSSProperties}
        />
      ))}
      <circle cx={WIDTH / 2} cy={cy} r="15" className="fill-signal" />
    </>
  );
}

const PICTURES = { build: Build, launch: Launch, grow: Grow };
const TILES: Record<PictogramKind, string> = { build: "bg-ink", launch: "bg-signal", grow: "bg-[#dfdfe6]" };

export function Pictogram({ kind, className }: { kind: PictogramKind; className?: string }) {
  const Picture = PICTURES[kind];
  return (
    <div aria-hidden className={cn("move-stage u-shape overflow-hidden", TILES[kind], className)} style={{ "--u": HEIGHT / WIDTH } as React.CSSProperties}>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} fill="none" className="h-full w-full">
        <Picture />
        {/* The wall has the colour of the page: a dark rim keeps the "U" in one piece. */}
        {kind === "build" ? (
          <path d={`M0 -5V${HEIGHT - WIDTH / 2}a${WIDTH / 2} ${WIDTH / 2} 0 0 0 ${WIDTH} 0V-5`} className="stroke-ink" strokeWidth="14" />
        ) : null}
      </svg>
    </div>
  );
}
