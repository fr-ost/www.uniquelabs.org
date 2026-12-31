import { describe, expect, it } from "vitest";
import { DIRECTION } from "@/components/sections/build-launch-grow";
import { CUP } from "@/components/visuals/cup/physics";
import { recordDrop, SEED } from "@/components/visuals/cup/record";
import { homeCoins, servicePages } from "@/content";

describe("the cup of coins on the home page", () => {
  const { coins, seconds } = recordDrop(homeCoins.length, SEED);

  it("holds every coin of the list", () => {
    expect(coins).toHaveLength(homeCoins.length);
    for (const [i, { x, y, r }] of coins.entries()) {
      const where = `coin ${i + 1} (${homeCoins[i]})`;
      if (y > CUP.bowlY) {
        expect(Math.hypot(x - CUP.bowlX, y - CUP.bowlY) + r, where).toBeLessThan(CUP.bowlR + 0.1);
      } else {
        expect(x - r, where).toBeGreaterThan(CUP.left - 0.1);
        expect(x + r, where).toBeLessThan(CUP.right + 0.1);
        // Not on top of the heap in the open air either.
        expect(y, where).toBeGreaterThan(CUP.leftRim);
      }
    }
  });

  it("lets the coins lie next to each other", () => {
    coins.forEach((a, i) => {
      for (const b of coins.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(a.r + b.r - 0.15);
    });
  });

  it("is full after a few seconds, and the same in every build", () => {
    expect(seconds).toBeLessThan(4);
    expect(recordDrop(homeCoins.length, SEED)).toEqual({ coins, seconds });
  });
});

it("every service page belongs to one step of Build, Launch, Grow", () => {
  // /services lists the services by step. A page that is missing here would not be listed there:
  // add its slug to DIRECTION in src/components/sections/build-launch-grow.tsx.
  const listed = DIRECTION.flatMap((step) => step.services);
  expect([...listed].sort()).toEqual(servicePages.map((page) => page.slug).sort());
});
