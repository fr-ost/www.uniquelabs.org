import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/** Text greys must stay readable: WCAG AA asks for a contrast of at least 4.5:1. */
const css = readFileSync(new URL("../../src/app/globals.css", import.meta.url), "utf8");

function token(name: string): string {
  const match = css.match(new RegExp(`--color-${name}: (#[0-9a-f]{6});`));
  if (!match?.[1]) throw new Error(`--color-${name} not found in globals.css`);
  return match[1];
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

describe("text colours", () => {
  it.each(["ink-400", "ink-300", "ink-200", "ink-100", "ink-50"])("%s is readable on every dark surface", (text) => {
    for (const surface of ["ink-950", "ink-900", "ink-850", "ink-800"]) {
      expect(contrast(token(text), token(surface)), `${text} on ${surface}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("dark text is used on the signal colour, because white is not readable there", () => {
    expect(contrast(token("ink-950"), token("signal-500"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#ffffff", token("signal-500"))).toBeLessThan(4.5);
  });
});
