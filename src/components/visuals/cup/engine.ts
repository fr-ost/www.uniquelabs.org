import { RATE, step, VIEW, type Coin } from "./physics";

/**
 * Lets visitors play with the coins: the mouse pushes them around, a click or
 * tap throws them up. Loaded by cup-stage.tsx on the first contact, and only
 * running while something moves and the cup is on the screen.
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
  let released = false;
  let visible = true;
  /** Seconds since somebody last touched the coins. */
  let quiet = 0;
  /** Where the coins were the last time it was checked whether they still move. */
  let places: Array<{ x: number; y: number }> = [];
  let checked = 0;

  const draw = () => {
    coins.forEach((coin, i) => {
      const { x, y, r } = rest[i]!;
      const move = (distance: number) => `${((distance / (2 * r)) * 100).toFixed(1)}%`;
      elements[i]!.style.transform = `translate(${move(coin.x - x)},${move(coin.y - y)})rotate(${coin.a.toFixed(3)}rad)`;
    });
  };

  const tick = (now: number) => {
    // After a pause (another tab, a slow frame) the time that was lost stays lost.
    owed += Math.max(0, Math.min(now - last, 40)) / 1000;
    last = now;
    for (; owed > 1 / RATE; owed -= 1 / RATE) {
      for (const coin of coins) coin.touched = false;
      step(coins);
      // A heap of round things would creep on for a long time. The longer
      // nobody touches it, the more the coins stick to each other.
      quiet += 1 / RATE;
      const hold = 1 - Math.min(0.08, Math.max(0, quiet - 0.5) * 0.05);
      for (const coin of coins) {
        if (!coin.touched) continue;
        coin.vx *= hold;
        coin.vy *= hold;
        coin.va *= hold;
      }
    }
    for (const coin of coins) {
      // Coins thrown over the rim come back from above.
      if (coin.y > VIEW.y + VIEW.h + 14) Object.assign(coin, { x: 16 + Math.random() * 8, y: -12, vx: 0, vy: 20 });
    }
    draw();
    request = visible && moving(now) ? requestAnimationFrame(tick) : 0;
  };
  /** Speeds say little: coins at rest still tremble. So this looks at how far they came in a third of a second. */
  const moving = (now: number) => {
    if (now - checked < 333) return true;
    checked = now;
    const far = coins.some((coin, i) => !places[i] || Math.hypot(coin.x - places[i].x, coin.y - places[i].y) > 0.15);
    places = coins.map(({ x, y }) => ({ x, y }));
    return far;
  };

  const wake = () => {
    if (!released) {
      // The recorded fall has ended (see `ready`), so from here on these styles count.
      for (const element of elements) element.style.animation = "none";
      released = true;
    }
    quiet = 0;
    resume();
  };
  const resume = () => {
    if (request || !visible) return;
    last = checked = performance.now();
    places = [];
    request = requestAnimationFrame(tick);
  };
  const onScreen = new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting;
    // What was still moving when the cup left the screen goes on.
    if (visible && released) resume();
  });
  onScreen.observe(stage);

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
      coin.vy -= (85 + Math.random() * 60) * strength;
      coin.vx += (coin.x - x) * 4 * strength + (Math.random() - 0.5) * 22;
      coin.va += (Math.random() - 0.5) * 22;
    }
    wake();
  };

  stage.addEventListener("pointermove", push);
  stage.addEventListener("click", toss);
  if (firstTap) toss(firstTap);
  return () => {
    cancelAnimationFrame(request);
    onScreen.disconnect();
    stage.removeEventListener("pointermove", push);
    stage.removeEventListener("click", toss);
  };
}
