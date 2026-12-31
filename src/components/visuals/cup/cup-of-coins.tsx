import { cn } from "@/lib/utils";
import { CupStage } from "./cup-stage";
import { VIEW } from "./physics";
import { recordDrop, SEED } from "./record";

const part = (value: number, of: number) => `${+((value / of) * 100).toFixed(2)}%`;
const place = (x: number, y: number, r: number) => ({
  left: part(x - r - VIEW.x, VIEW.w),
  top: part(y - r - VIEW.y, VIEW.h),
  width: part(2 * r, VIEW.w),
});

/**
 * The logo as a cup that fills with coins. The coins lie where the fall ends,
 * so without animations (or on paper) the picture is simply finished.
 */
export function CupOfCoins({
  coins,
  label,
  className,
}: {
  coins: Array<{ id: string; src: string }>;
  label: string;
  className?: string;
}) {
  const drop = recordDrop(coins.length, SEED);
  // Only the name and the duration: the rest is in globals.css (.coin), where
  // small screens can still pause it.
  const animation = (index: number) => ({ animationName: `coin-${index}`, animationDuration: `${drop.seconds.toFixed(2)}s` });
  return (
    <CupStage label={label} className={cn("coins relative", className)}>
      <style>{drop.coins.map((coin, index) => `@keyframes coin-${index}{${coin.keyframes}}`).join("")}</style>
      <noscript>
        <style>{".coins>*{animation:none!important}"}</style>
      </noscript>
      <svg viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} fill="none" className="w-full overflow-visible">
        <path d="M9.5 6.5V21a10.5 10.5 0 0 0 21 0v-3.75" stroke="currentColor" strokeWidth="5" />
      </svg>
      {coins.map(({ id, src }, index) => {
        const coin = drop.coins[index]!;
        return (
          // eslint-disable-next-line @next/next/no-img-element -- small files, served as they are
          <img
            key={id}
            src={src}
            alt=""
            width={128}
            height={128}
            decoding="async"
            fetchPriority="low"
            draggable={false}
            className="coin"
            style={{ ...place(coin.x, coin.y, coin.r), transform: `rotate(${coin.tilt}deg)`, ...animation(index) }}
          />
        );
      })}
      <span className="cup-ball" style={{ ...place(30, 9.6, 3.35), animationDelay: `${(drop.seconds * 0.78).toFixed(2)}s` }} />
    </CupStage>
  );
}
