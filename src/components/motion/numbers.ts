/**
 * The digits of a number roll into place, like on a counter. With a number in
 * `data-roll` they come from that one (a year from the year before it),
 * otherwise they run through a few rounds. The number itself stays in the page
 * the whole time: the rolling digits only lie on top of it and are gone
 * afterwards.
 */
export function roll(number: HTMLElement): void {
  const text = number.firstChild;
  if (!(text instanceof Text) || number.dataset.rolling !== undefined) return;
  const from = number.getBoundingClientRect();
  const range = document.createRange();
  const digits = [...text.data].flatMap((letter, i) => {
    if (letter < "0" || letter > "9") return [];
    range.setStart(text, i);
    range.setEnd(text, i + 1);
    return [{ digit: Number(letter), box: range.getBoundingClientRect() }];
  });
  if (digits.length === 0) return;
  // `data-roll` alone is "true" in the page, which has as many letters as a year.
  const start = number.dataset.roll ?? "";
  const before = /^\d+$/.test(start) && start.length === digits.length ? start : null;

  const layer = document.createElement("span");
  layer.setAttribute("aria-hidden", "true");
  layer.className = "reels";
  layer.style.color = getComputedStyle(number).color;
  const animations = digits.map(({ digit, box }, i) => {
    const reel = document.createElement("span");
    reel.style.cssText = `left:${box.left - from.left}px;top:${box.top - from.top}px;width:${box.width}px;height:${box.height}px`;
    // Further to the right the digits change more often.
    const count = before ? (digit - Number(before[i]) + 10) % 10 : 7 + i * 6;
    const strip = document.createElement("span");
    strip.style.lineHeight = `${box.height}px`;
    strip.textContent = Array.from({ length: count + 1 }, (_, back) => (digit + 10 * count - back) % 10).join("\n");
    reel.append(strip);
    layer.append(reel);
    return strip.animate([{ transform: `translateY(${-count * box.height}px)` }, { transform: "none" }], {
      duration: before ? 650 + count * 60 : 900 + i * 220,
      easing: "cubic-bezier(0.16, 1, 0.3, 1)",
    });
  });
  number.dataset.rolling = "";
  number.append(layer);
  void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
    layer.remove();
    delete number.dataset.rolling;
  });
}
