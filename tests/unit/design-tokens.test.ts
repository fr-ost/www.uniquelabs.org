import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/** Text must stay readable on every tone: WCAG AA asks for a contrast of at least 4.5:1. */
const css = readFileSync(new URL("../../src/app/globals.css", import.meta.url), "utf8");

const colours = (block: string) => Object.fromEntries([...block.matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map(([, name, value]) => [name, value!]));

/** The colours a tone sets on the screen (the first block; printing has its own further down). */
function tone(name: string) {
  const block = css.match(new RegExp(`\\.tone-${name} \\{([^}]*)\\}`))?.[1];
  if (!block) throw new Error(`.tone-${name} not found in globals.css`);
  const found = colours(block);
  return (key: string) => {
    if (!found[key]) throw new Error(`--${key} not found in .tone-${name}`);
    return found[key];
  };
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const value = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

describe.each(["ink", "paper", "signal"])("the %s tone", (name) => {
  const colour = tone(name);

  it.each(["fg", "fg-2", "fg-3", "accent"])("%s is readable on everything it can stand on", (text) => {
    for (const surface of ["surface", "card", "raised"]) {
      expect(contrast(colour(text), colour(surface)), `${text} on ${surface}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("has readable buttons", () => {
    for (const button of ["button", "button-hover"]) {
      expect(contrast(colour("on-button"), colour(button)), button).toBeGreaterThanOrEqual(4.5);
    }
  });
});

it("the three tones are the three brand colours", () => {
  const brand = colours(css.match(/@theme \{([^]*?)\n\}/)![1]!);
  for (const name of ["ink", "paper", "signal"]) expect(tone(name)("surface"), name).toBe(brand[`color-${name}`]);
});

it("the orange carries dark text, because white is not readable on it", () => {
  expect(contrast("#ffffff", tone("signal")("surface"))).toBeLessThan(4.5);
});
