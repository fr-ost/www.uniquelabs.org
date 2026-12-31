import { RATE, speed, step, VIEW, type Coin } from "./physics";

/**
 * Lets visitors play with the coins: the mouse pushes them around, a click or
 * tap throws them up. Loaded by cup-stage.tsx on the first contact, and only
 * running while something moves.
 */
export function play(stage: HTMLElement, firstTap?: MouseEvent): () => void {
  const elements = [...stage.querySelectorAll<HTMLElement>(".coin")];
  const unit = () => stage.clientWidth / VIEW.w;
  const scale = unit();
  const rest = elements.map((element) => {
    const r = element.offsetWidth / 2 / scale;
    return { x: VIEW.x + element.offsetLeft / scale + r, y: VIEW.y + element.offsetTop / scale + r, r };
  });
  const coins: Coin[] = rest.map((place, i) => ({
    ...place,
    a: (parseFloat(elements[i]!.style.transform.slice(7)) * Math.PI) / 180,
    vx: 0,
    vy: 0,
    va: 0,
    wait: 0,
    touched: true,
  }));

  let request = 0;
  let last = 0;
  let owed = 0;
  let still = 0;
  let released = false;

  const draw = () => {
    coins.forEach((coin, i) => {
      const { x, y, r } = rest[i]!;
      const move = (distance: number) => `${((distance / (2 * r)) * 100).toFixed(1)}%`;
      elements[i]!.style.transform = `translate(${move(coin.x - x)},${move(coin.y - y)})rotate(${coin.a.toFixed(3)}rad)`;
    });
  };

  const tick = (now: number) => {
    // After a pause (another tab, a slow frame) the time that was lost stays lost.
    owed += Math.min(now - last, 40) / 1000;
    last = now;
    for (; owed > 1 / RATE; owed -= 1 / RATE) step(coins);
    for (const coin of coins) {
      // Coins thrown over the rim come back from above.
      if (coin.y > VIEW.y + VIEW.h + 14) Object.assign(coin, { x: 16 + Math.random() * 8, y: -12, vx: 0, vy: 20 });
    }
    draw();
    still = speed(coins) < 0.4 ? still + 1 : 0;
    request = still < 20 ? requestAnimationFrame(tick) : 0;
  };

  const wake = () => {
    if (!released) {
      // The recorded fall has ended (see `ready`), so from here on these styles count.
      for (const element of elements) element.style.animation = "none";
      released = true;
    }
    still = 0;
    if (request) return;
    last = performance.now();
    request = requestAnimationFrame(tick);
  };

  /** While the recorded fall is still playing, the coins cannot be touched. */
  const ready = () => released || elements.every((element) => element.getAnimations().every((animation) => animation.playState === "finished"));

  const at = (event: MouseEvent) => {
    const box = stage.getBoundingClientRect();
    const u = unit();
    return { x: VIEW.x + (event.clientX - box.left) / u, y: VIEW.y + (event.clientY - box.top) / u, time: event.timeStamp };
  };

  let before = { x: 0, y: 0, time: -1000 };
  const push = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    const now = at(event);
    const seconds = Math.max(0.004, (now.time - before.time) / 1000);
    const limit = (value: number) => Math.max(-90, Math.min(90, value));
    const vx = limit((now.x - before.x) / seconds);
    const vy = limit((now.y - before.y) / seconds);
    before = now;
    if (seconds > 0.2 || !ready()) return;
    for (const coin of coins) {
      if (Math.hypot(coin.x - now.x, coin.y - now.y) > coin.r + 0.6) continue;
      coin.vx += (vx - coin.vx) * 0.45;
      coin.vy += (vy - coin.vy) * 0.45;
      wake();
    }
  };

  const toss = (event: MouseEvent) => {
    if (!ready()) return;
    const { x, y } = at(event);
    for (const coin of coins) {
      const distance = Math.hypot(coin.x - x, coin.y - y);
      if (distance > 11) continue;
      const strength = 1 - distance / 14;
      coin.vy -= (55 + Math.random() * 30) * strength;
      coin.vx += (coin.x - x) * 4 * strength + (Math.random() - 0.5) * 16;
      coin.va += (Math.random() - 0.5) * 14;
    }
    wake();
  };

  stage.addEventListener("pointermove", push);
  stage.addEventListener("click", toss);
  if (firstTap) toss(firstTap);
  return () => {
    cancelAnimationFrame(request);
    stage.removeEventListener("pointermove", push);
    stage.removeEventListener("click", toss);
  };
}
