/** All lengths are in parts of the font size. This is the middle of the ball, seen from the left edge of the full stop (`.stop` in globals.css). */
const MIDDLE = 0.155;
/** Per second². */
const GRAVITY = 74;

type Point = { x: number; y: number };

/** The tops of the letters the ball touches, one in the middle of every word. Seen from where the ball lies at the end. */
function steppingStones(stop: HTMLElement, size: number): Point[] {
  const line = stop.parentElement!;
  const end = stop.getBoundingClientRect();
  const style = getComputedStyle(line);
  const pen = document.createElement("canvas").getContext("2d");
  if (!pen) return [];
  pen.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
  const stones: Point[] = [];
  const range = document.createRange();
  for (const node of line.childNodes) {
    if (!(node instanceof Text)) continue;
    for (const word of node.data.matchAll(/[\p{L}\p{N}][^\s]*/gu)) {
      const letters = word[0].replace(/[^\p{L}\p{N}]+$/u, "");
      const at = word.index + Math.floor((letters.length - 1) / 2);
      range.setStart(node, at);
      range.setEnd(node, at + 1);
      const box = range.getBoundingClientRect();
      stones.push({
        x: (box.left + box.width / 2 - end.left) / size - MIDDLE,
        y: (box.bottom - end.bottom - pen.measureText(node.data[at]!).actualBoundingBoxAscent) / size,
      });
    }
  }
  return stones;
}

/**
 * The full stop of a headline is a ball. It jumps back to the first word, hops
 * from word to word and stops where it belongs: at the end. The words give way
 * a little under it. It starts and ends in its place, so the headline is
 * complete whenever this does not run.
 */
export function hopAlong(stop: HTMLElement): void {
  const line = stop.parentElement;
  // The line moves as long as the ball does.
  if (!line || line.getAnimations().length > 0) return;
  const size = parseFloat(getComputedStyle(stop).fontSize);
  const stones = steppingStones(stop, size);
  if (stones.length === 0) return;

  const frames: Array<{ time: number; x: number; y: number; wide: number; tall: number }> = [{ time: 0, x: 0, y: 0, wide: 1.25, tall: 0.7 }];
  const landings: number[] = [];
  let time = 0.09;
  let from: Point = { x: 0, y: 0 };
  /** One jump: a parabola, `high` above the higher end. */
  const jump = (to: Point, high: number, squash: number) => {
    const top = Math.min(from.y, to.y) - high;
    const up = Math.sqrt((2 * (from.y - top)) / GRAVITY);
    const whole = up + Math.sqrt((2 * (to.y - top)) / GRAVITY);
    for (let i = 0; i <= 8; i++) {
      const t = (i / 8) * whole;
      const speed = Math.min(0.14, Math.abs(t - up) * 0.9);
      frames.push({
        time: time + t,
        x: from.x + ((to.x - from.x) * i) / 8,
        y: top + (GRAVITY * (t - up) ** 2) / 2,
        wide: 1 - speed * 0.6,
        tall: 1 + speed,
      });
    }
    time += whole;
    landings.push(time);
    // Flat for a moment, then off again.
    time += 0.045;
    frames.push({ time, x: to.x, y: to.y, wide: 1 + squash, tall: 1 - squash });
    from = to;
  };
  const way = (to: Point) => Math.abs(to.x - from.x);
  stones.forEach((stone, i) => jump(stone, i === 0 ? 0.55 + way(stone) * 0.05 : 0.3 + way(stone) * 0.05, 0.28));
  jump({ x: 0, y: 0 }, 0.3, 0.3);
  jump({ x: 0, y: 0 }, 0.13, 0.12);
  jump({ x: 0, y: 0 }, 0.03, 0);

  // Long headlines are read a little faster: nobody waits for a ball.
  const duration = Math.min(time, 1.3 + time * 0.3) * 1000;
  const em = (value: number) => `${value.toFixed(3)}em`;
  stop.animate(
    frames.map((frame) => ({
      offset: Math.min(1, frame.time / time),
      transform: `translate(${em(frame.x)},${em(frame.y)})scale(${frame.wide.toFixed(3)},${frame.tall.toFixed(3)})`,
    })),
    { duration, pseudoElement: "::before" },
  );

  // The words give way under each landing.
  const dips = landings.slice(0, stones.length + 1);
  line.animate(
    [
      { offset: 0, transform: "none" },
      ...dips.flatMap((at) => [
        { offset: at / time, transform: "none" },
        { offset: Math.min(0.999, (at + 0.06) / time), transform: "translateY(0.035em)" },
        { offset: Math.min(0.9995, (at + 0.16) / time), transform: "none" },
      ]),
      { offset: 1, transform: "none" },
    ].filter((frame, i, all) => i === 0 || frame.offset > all[i - 1]!.offset),
    { duration },
  );
}
