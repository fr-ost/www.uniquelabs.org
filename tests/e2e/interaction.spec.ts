import { expect, test, type Page } from "@playwright/test";

/**
 * How the site behaves while somebody uses it: menus, the long partner list,
 * the screenshot viewer, Back, printing, and the rules that keep it smooth
 * (see "Motion performance rules" in docs/ARCHITECTURE.md).
 */

/** Everything a page needs has loaded and the scripts are running. */
async function open(page: Page, path: string) {
  await page.goto(path, { waitUntil: "networkidle" });
}

const scrollY = (page: Page) => page.evaluate(() => Math.round(window.scrollY));

/** From now on the page counts how often a script asks for another frame. Before the page is opened. */
const countFrames = (page: Page) =>
  page.addInitScript(() => {
    const counter = window as unknown as { frames: number };
    counter.frames = 0;
    const own = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (callback) => {
      counter.frames++;
      return own(callback);
    };
  });

/** How many frames scripts ask for within a third of a second: 0 when every clock has stopped. */
const frames = (page: Page) =>
  page.evaluate(async () => {
    const counter = window as unknown as { frames: number };
    const before = counter.frames;
    await new Promise((resolve) => setTimeout(resolve, 330));
    return counter.frames - before;
  });

test.describe("menus", () => {
  test("turning a tablet sideways closes the phone menu and the page scrolls again", async ({ page, isMobile }) => {
    test.skip(!isMobile, "The phone menu only exists on small screens");
    await page.setViewportSize({ width: 744, height: 1133 });
    await open(page, "/");
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page.getByRole("dialog", { name: "Site navigation" })).toBeVisible();
    await page.setViewportSize({ width: 1133, height: 744 });
    await expect(page.getByRole("dialog", { name: "Site navigation" })).toBeHidden();
    expect(await page.evaluate(() => getComputedStyle(document.body).overflowY)).not.toBe("hidden");
  });

  test("the open phone menu keeps the keyboard inside", async ({ page, isMobile }) => {
    test.skip(!isMobile, "The phone menu only exists on small screens");
    await open(page, "/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const main = page.locator("#main");
    await expect(main).toHaveAttribute("aria-hidden", "true");
    // `inert` would restyle the whole page and make the menu open late.
    expect(await main.evaluate((el) => (el as HTMLElement).inert)).toBe(false);
    for (let i = 0; i < 26; i++) {
      await page.keyboard.press(i < 20 ? "Tab" : "Shift+Tab");
      const inside = await page.evaluate(
        // nextjs-portal is the toolbar of the development server.
        () => document.activeElement === document.body || !!document.activeElement?.closest("header, #mobile-menu, nextjs-portal"),
      );
      expect(inside, `after ${i + 1} times Tab`).toBe(true);
    }
    // Closing the menu gives the page back.
    await page.keyboard.press("Escape");
    await expect(main).not.toHaveAttribute("aria-hidden");
  });

  test("the ball in the menu hops to the pointer and to the keyboard, and back", async ({ page, isMobile }) => {
    test.skip(isMobile, "The top menu only exists on wide screens");
    await open(page, "/products");
    const menu = page.getByRole("navigation", { name: "Primary" });
    const under = () =>
      menu.evaluate((nav) => {
        const { left, width } = nav.querySelector('li[role="presentation"]')!.getBoundingClientRect();
        const at = left + width / 2;
        return [...nav.querySelectorAll("a")].find((link) => link.getBoundingClientRect().left < at && link.getBoundingClientRect().right > at)?.textContent;
      });
    await expect.poll(under).toBe("Products");
    await menu.getByRole("link", { name: "Journey" }).hover();
    await expect.poll(under).toBe("Journey");
    await page.mouse.move(400, 500);
    await expect.poll(under).toBe("Products");
    await menu.getByRole("link", { name: "Team" }).focus();
    await expect.poll(under).toBe("Team");
  });
});

test.describe("long partner list", () => {
  test("clicking a partner does not unfold the list, the keyboard does", async ({ page }) => {
    await open(page, "/partnerships");
    const list = page.locator("#tier-2");
    const toggle = list.locator("button[aria-expanded]");
    const first = list.locator("li a").first();
    await first.evaluate((link) => link.addEventListener("click", (event) => event.preventDefault()));
    await first.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    // Tab from partner to partner: the list opens before the focus disappears below the fold.
    for (let i = 0; i < 60 && (await toggle.getAttribute("aria-expanded")) === "false"; i++) await page.keyboard.press("Tab");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(await page.evaluate(() => !!document.activeElement?.closest("#tier-2 li"))).toBe(true);
  });

  test("Show less keeps the reader at the list", async ({ page }) => {
    await open(page, "/partnerships");
    const toggle = page.locator("#tier-2 button[aria-expanded]");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toBeInViewport();
  });
});

test("the page behind the screenshot viewer stays still", async ({ page, isMobile }) => {
  test.skip(isMobile, "Uses the mouse wheel");
  await open(page, "/products/unique-pdf");
  await page.getByRole("button", { name: /Enlarge screenshot/ }).first().click();
  await expect(page.getByRole("button", { name: /Close/ })).toBeFocused();
  const before = await scrollY(page);
  await page.mouse.move(600, 400);
  await page.mouse.wheel(0, 900);
  await page.waitForTimeout(400);
  expect(await scrollY(page)).toBe(before);
  // Closing it gives the page back.
  await page.keyboard.press("Escape");
  await page.mouse.wheel(0, 300);
  await expect.poll(() => scrollY(page)).toBeGreaterThan(before);
});

test("the product cards from the server are not built a second time", async ({ page }) => {
  await page.addInitScript(() => {
    const counter = window as unknown as { removedCards: number };
    counter.removedCards = 0;
    new MutationObserver((records) => {
      for (const record of records)
        for (const node of record.removedNodes)
          if (node instanceof Element) counter.removedCards += node.querySelectorAll("article").length + (node.matches("article") ? 1 : 0);
    }).observe(document, { childList: true, subtree: true });
  });
  await open(page, "/products");
  expect(await page.evaluate(() => (window as unknown as { removedCards: number }).removedCards)).toBe(0);
});

test.describe("scrolling", () => {
  /** Counts the scroll positions the page passes through from now on. */
  async function trackPositions(page: Page) {
    await page.evaluate(() => {
      const seen = new Set<number>();
      (window as unknown as { positions: Set<number> }).positions = seen;
      const look = () => {
        seen.add(Math.round(window.scrollY));
        requestAnimationFrame(look);
      };
      look();
    });
    return () => page.evaluate(() => [...(window as unknown as { positions: Set<number> }).positions]);
  }

  test("Back returns to the same place at once", async ({ page }) => {
    await open(page, "/");
    const link = page.locator('main a[href="/products/unique-pdf"]').first();
    await link.scrollIntoViewIfNeeded();
    await page.evaluate(() =>
      window.addEventListener("click", () => sessionStorage.setItem("clicked-at", String(Math.round(window.scrollY))), true),
    );
    await link.click();
    await expect(page).toHaveURL(/\/products\/unique-pdf$/);
    await expect(page.locator("h1")).toHaveText("Unique PDF");
    const clickedAt = await page.evaluate(() => Number(sessionStorage.getItem("clicked-at")));
    expect(clickedAt).toBeGreaterThan(500);

    const positions = await trackPositions(page);
    await page.goBack();
    await expect.poll(async () => Math.abs((await scrollY(page)) - clickedAt)).toBeLessThan(20);
    // Straight there: no ride from the top of the page through everything in between.
    expect((await positions()).length).toBeLessThan(6);
  });

  test("links within a page glide to their target", async ({ page }) => {
    await open(page, "/journey");
    const positions = await trackPositions(page);
    await page.locator('main nav[aria-label="Jump to year"] a').last().click();
    await expect(page).toHaveURL(/#year-/);
    await expect.poll(async () => (await positions()).length).toBeGreaterThan(8);
  });
});

test.describe("nothing is hidden", () => {
  /** Text and pictures in <main> that are on the page but cannot be seen, as short descriptions. */
  const unseen = (page: Page, onScreenOnly = false) =>
    page.evaluate((onScreenOnly) => {
      const strength = (el: Element): number => {
        const style = getComputedStyle(el);
        const own = style.visibility === "hidden" ? 0 : Number(style.opacity);
        return el.parentElement ? own * strength(el.parentElement) : own;
      };
      const all = [...document.querySelectorAll("main :is(h1, h2, h3, p, a, dd, li, summary, img)")].filter((el) => {
        const box = el.getBoundingClientRect();
        if (box.width < 2 || box.height < 2 || el.closest(".sr-only, .coins")) return false;
        return !onScreenOnly || (box.bottom > 0 && box.top < window.innerHeight);
      });
      return { checked: all.length, faint: all.filter((el) => strength(el) < 0.95).map((el) => el.textContent?.trim().slice(0, 40) || el.localName) };
    }, onScreenOnly);

  test("every page is complete without scrolling", async ({ page }) => {
    for (const path of ["/", "/about", "/services", "/journey", "/products/unique-pdf", "/team"]) {
      await open(page, path);
      const { checked, faint } = await unseen(page);
      expect(checked, path).toBeGreaterThan(20);
      expect(faint, path).toEqual([]);
    }
  });

  test("somebody who scrolls quickly never sees an empty page", async ({ page }) => {
    await open(page, "/");
    let checked = 0;
    for (let step = 0; step < 16; step++) {
      await page.evaluate(async () => {
        window.scrollBy({ top: window.innerHeight * 0.6, behavior: "instant" });
        await new Promise(requestAnimationFrame);
      });
      const now = await unseen(page, true);
      checked += now.checked;
      expect(now.faint).toEqual([]);
    }
    expect(checked).toBeGreaterThan(60);
  });

  test("printing shows everything in dark text on white", async ({ page }) => {
    await open(page, "/");
    await page.emulateMedia({ media: "print" });
    expect((await unseen(page)).faint).toEqual([]);
    // Browsers leave out background colours on paper: light text on a dark button would be gone.
    for (const path of ["/", "/products", "/contact"]) {
      await open(page, path);
      const light = await page.locator("main :is(h1, h2, h3, p, a, button)").evaluateAll((all) =>
        all
          .filter((el) => !el.closest(".sr-only"))
          .filter((el) => (getComputedStyle(el).color.match(/\d+/g) ?? []).slice(0, 3).every((part) => Number(part) > 150))
          .map((el) => el.textContent?.trim().slice(0, 40)),
      );
      expect(light, path).toEqual([]);
    }
  });
});

/**
 * The page moves when the visitor does: see "Motion" in docs/ARCHITECTURE.md.
 * Everything starts and ends in the place it has in the finished page, and
 * then stands still.
 */
test.describe("motion", () => {
  /** What goes on by itself right now: clocks of scripts, and animations that do not belong to the scroll. */
  const busy = async (page: Page) =>
    (await frames(page)) +
    (await page.evaluate(() => document.getAnimations().filter((animation) => animation.playState === "running" && animation.timeline === document.timeline).length));

  /** Walks down the page like a reader, and lets the browser draw every stop. */
  const walkDown = (page: Page) =>
    page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight * 0.4) {
        window.scrollTo({ top: y, behavior: "instant" });
        await new Promise((resolve) => setTimeout(resolve, 60));
      }
    });

  test("things that follow the scroll end exactly in place", async ({ page, isMobile }) => {
    for (const [path, ...parts] of [
      ["/", ".rise", ".ruled", ...(isMobile ? [] : [".move-mark circle"])],
      ["/team", ".portrait img"],
      ["/about", ".spoken span span"],
    ] as const) {
      await open(page, path!);
      for (const part of parts) {
        // From below the screen up to its top, in small steps.
        const progress = await page
          .locator(part)
          .last()
          .evaluate(async (el) => {
            const picture = el.closest(".portrait, .spoken, svg") ?? el;
            const steps: number[] = [];
            // Things that lie back at first look lower than they are, so this starts well below the screen.
            for (let place = 1.3; place > 0.1; place -= 0.05) {
              window.scrollBy({ top: picture.getBoundingClientRect().top - innerHeight * place, behavior: "instant" });
              for (let frame = 0; frame < 2; frame++) await new Promise(requestAnimationFrame);
              const own = el.getAnimations({ subtree: true }).find((animation) => animation.timeline !== document.timeline);
              steps.push(own?.effect?.getComputedTiming().progress ?? -1);
            }
            return steps;
          });
        const what = `${path} ${part}: ${progress.map((step) => step.toFixed(2)).join(" ")}`;
        expect(progress[0], what).toBe(0);
        expect(progress.at(-1), what).toBe(1);
        expect(progress, what).toEqual([...progress].sort((a, b) => a - b));
        // Seen on the way, too: it does not jump.
        expect(new Set(progress).size, what).toBeGreaterThan(2);
      }
    }
  });

  test("on phones the portraits take on colour while somebody swipes", async ({ page, isMobile }) => {
    test.skip(!isMobile, "The row is a grid on wide screens");
    await open(page, "/");
    const row = page.locator(".swipe", { has: page.locator(".portrait") });
    await row.evaluate((el) => window.scrollBy({ top: el.getBoundingClientRect().top - window.innerHeight * 0.2, behavior: "instant" }));
    /** How grey the last person of the row is, from 0 to 1. */
    const grey = () =>
      row
        .locator(".portrait img")
        .last()
        .evaluate((img) => Math.max(0, ...[...getComputedStyle(img).filter.matchAll(/grayscale\(([\d.]+)\)/g)].map(([, part]) => Number(part))));
    expect(await grey()).toBe(1);
    await row.evaluate((el) => el.scrollTo({ left: el.scrollWidth, behavior: "instant" }));
    await expect.poll(grey).toBeLessThan(0.01);
  });

  test("nothing stands between moving things and the scroll of the page", async ({ page }) => {
    // `overflow: hidden` somewhere around them would stop the movement, and the ball of a timeline with it.
    for (const path of ["/", "/about", "/services", "/journey", "/team"]) {
      await open(page, path);
      const stuck = await page.locator(".rise, .ruled, .spoken, .row, .track, .move-mark").evaluateAll((all) =>
        all.flatMap((el) => {
          const around: string[] = [];
          for (let box = el.parentElement; box && box !== document.body; box = box.parentElement) {
            const { overflowX, overflowY } = getComputedStyle(box);
            if (/hidden|auto|scroll/.test(overflowX + overflowY)) around.push(`${el.className} in ${box.className}`);
          }
          return around;
        }),
      );
      expect(stuck, path).toEqual([]);
    }
  });

  test("the three drawings play when somebody gets to them", async ({ page }) => {
    await open(page, "/");
    // Next to each other they set each other off, so all of them are watched all the time.
    const pictures = await page.evaluate(async () => {
      const drawings = [...document.querySelectorAll<HTMLElement>("[data-toy]")];
      const seen = drawings.map(() => new Set<string>());
      for (const drawing of drawings) {
        window.scrollBy({ top: drawing.getBoundingClientRect().top - window.innerHeight * 0.3, behavior: "instant" });
        for (let i = 0; i < 40; i++) {
          drawings.forEach((one, j) => seen[j]!.add(one.querySelector("canvas")?.toDataURL() ?? ""));
          await new Promise((resolve) => setTimeout(resolve, 50));
        }
      }
      return seen.map((different) => different.size);
    });
    expect(pictures).toHaveLength(3);
    for (const different of pictures) expect(different, `different pictures: ${pictures.join(", ")}`).toBeGreaterThan(5);
  });

  test("every page comes to rest: standing still costs nothing", async ({ page }) => {
    await countFrames(page);
    for (const path of ["/", "/about", "/services", "/partnerships", "/journey", "/team"]) {
      await open(page, path);
      await walkDown(page);
      await expect.poll(() => busy(page), { message: path, timeout: 15_000 }).toBe(0);
    }
  });

  test("the numbers stay in the page while their digits roll", async ({ page }) => {
    await open(page, "/");
    const number = page.locator('[data-roll="true"]').last();
    // What screen readers and crawlers get: the text, without the digits that lie on top of it.
    const text = () => number.evaluate((el) => [...el.childNodes].map((node) => (node instanceof Element && node.getAttribute("aria-hidden") ? "" : node.textContent)).join(""));
    await number.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(number).toHaveAttribute("data-rolling");
    const meanwhile = await text();
    expect(meanwhile).toMatch(/^[1-9]/);
    await expect(number).not.toHaveAttribute("data-rolling");
    await expect(number).toHaveText(meanwhile);
  });

  test("the ball of the timeline goes to the year somebody points at", async ({ page, isMobile }) => {
    test.skip(isMobile, "On phones it runs down a line with the reader");
    await open(page, "/");
    const journey = page.locator("[data-journey]");
    await journey.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    const years = await journey.locator("[data-year]").count();
    /** Where it is, in years. */
    const at = () =>
      journey.evaluate((root, count) => {
        const ball = root.querySelector("[data-ball]")!.getBoundingClientRect();
        return Number(((ball.left - root.getBoundingClientRect().left) / (root.clientWidth / count)).toFixed(1));
      }, years);
    // It starts at today, runs through the years once, and is back at today.
    await expect.poll(at).toBeLessThan(1);
    await expect.poll(at, { timeout: 10_000 }).toBe(years - 1);
    await journey.locator("[data-year]").nth(1).hover();
    await expect.poll(at).toBe(1);
    await page.mouse.move(5, 5);
    await expect.poll(at).toBe(years - 1);
  });

  test("the full stop of a headline is a ball that hops over the words, back to its place", async ({ page, isMobile }) => {
    await open(page, "/services");
    const headline = page.locator("main h2", { has: page.locator(".stop") }).first();
    await headline.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    const hops = () => headline.evaluate((el) => el.getAnimations({ subtree: true }).length);
    await expect.poll(hops).toBeGreaterThan(0);
    await expect.poll(hops, { timeout: 10_000 }).toBe(0);
    // And again when somebody points at it or taps it.
    await (isMobile ? headline.tap() : headline.hover());
    await expect.poll(hops).toBeGreaterThan(0);
  });

  test("people who prefer no motion get the finished page", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await countFrames(page);
    for (const path of ["/", "/services", "/about", "/journey"]) {
      await open(page, path);
      await walkDown(page);
      expect(await page.locator("canvas, .toy-ball, .reels").count(), path).toBe(0);
      expect(await busy(page), path).toBe(0);
    }
  });

  test("on paper everything is finished, also what was moving", async ({ page }) => {
    await open(page, "/about");
    await page.locator("[data-rolling]").first().waitFor();
    await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
    expect(await page.locator("[data-rolling], .reels").count()).toBe(0);
    expect(await page.locator("h1").evaluate((h1) => h1.getAnimations({ subtree: true }).length)).toBe(0);

    await open(page, "/");
    const drawing = page.locator('[data-toy="build"]');
    await drawing.scrollIntoViewIfNeeded();
    await expect(drawing.locator("canvas")).toBeVisible();
    await page.emulateMedia({ media: "print" });
    await expect(drawing.locator("canvas")).toBeHidden();
    await expect(drawing.locator("svg")).toBeVisible();
  });
});

test("everything in a sideways row can be reached with the keyboard", async ({ page, isMobile }) => {
  test.skip(!isMobile, "The rows are grids on wide screens");
  for (const path of ["/", "/about", "/team/shahriar-ahmed", "/products/growx"]) {
    await open(page, path);
    const stuck = await page.locator("main *").evaluateAll((all) =>
      all
        .filter((el) => /auto|scroll/.test(getComputedStyle(el).overflowX) && el.scrollWidth > el.clientWidth + 1)
        .flatMap((row) => [...row.querySelectorAll("li")].filter((item) => !item.querySelector("a, button")))
        .map((item) => item.textContent?.trim().slice(0, 40)),
    );
    expect(stuck, path).toEqual([]);
  }
});

test("high-contrast mode shows the menu button and the open page", async ({ page, isMobile }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await open(page, "/products");
  if (isMobile) {
    const [line, behind] = await page.getByRole("button", { name: "Open menu" }).evaluate((button) => {
      const line = button.querySelector("span > span")!;
      return [getComputedStyle(line).backgroundColor, getComputedStyle(document.querySelector("header")!).backgroundColor];
    });
    expect(line).not.toBe(behind);
  } else {
    const menu = page.getByRole("navigation", { name: "Primary" });
    await expect(menu.getByRole("link", { name: "Products" })).toHaveCSS("text-decoration-line", "underline");
    await expect(menu.getByRole("link", { name: "Team" })).toHaveCSS("text-decoration-line", "none");
  }
  await expect(page.locator(".btn-primary").last()).toHaveCSS("border-top-style", "solid");
});

test.describe("the cup of coins", () => {
  /** How many coins lie inside the "U" right now. */
  const inside = (page: Page) =>
    page.locator(".coins").evaluate((stage) => {
      const cup = stage.querySelector("svg")!.getBoundingClientRect();
      return [...stage.querySelectorAll(".coin")].filter((coin) => {
        const { left, top, width, height } = coin.getBoundingClientRect();
        return left > cup.left && left + width < cup.right && top > cup.top && top + height < cup.bottom;
      }).length;
    });

  test("fills up once it is on the screen", async ({ page }) => {
    await open(page, "/");
    const total = await page.locator(".coins .coin").count();
    expect(total).toBeGreaterThan(8);
    await page.locator(".coins").scrollIntoViewIfNeeded();
    await expect.poll(() => inside(page), { timeout: 10_000 }).toBe(total);
  });

  test("comes to rest after somebody has played with it, and stops off the screen", async ({ page }) => {
    await countFrames(page);
    await open(page, "/");
    const total = await page.locator(".coins .coin").count();
    const goTo = (place: string) => page.locator(place).evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await goTo(".coins");
    await expect.poll(() => inside(page), { timeout: 10_000 }).toBe(total);
    const { x, y, width, height } = (await page.locator(".coins").boundingBox())!;
    const click = () => page.mouse.click(x + width * 0.45, y + height * 0.7);
    // The recorded fall has to be over before the coins can be touched.
    const clickAndCount = async () => {
      await click();
      return frames(page);
    };
    await expect.poll(clickAndCount, { timeout: 10_000 }).toBeGreaterThan(5);
    await expect.poll(() => frames(page), { timeout: 10_000 }).toBe(0);

    // Left alone while they are in the air, the coins wait until somebody is back.
    await click();
    await goTo("footer");
    await page.waitForTimeout(400);
    expect(await frames(page)).toBe(0);
    await goTo(".coins");
    expect(await frames(page)).toBeGreaterThan(5);
  });

  test("is full from the start for people who prefer no motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    expect(await inside(page)).toBe(await page.locator(".coins .coin").count());
    expect(await page.evaluate(() => document.getAnimations().filter((animation) => animation.playState === "running").length)).toBe(0);
  });
});

test("nothing is cut off on the smallest phones", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const path of ["/", "/products", "/contact", "/partnerships", "/press", "/journey", "/services/chrome-extension-development"]) {
    await open(page, path);
    const cut = await page.locator("main :is(h1, h2, h3, a, span, p, li)").evaluateAll((all) =>
      all
        .filter((el) => {
          const style = getComputedStyle(el);
          const clipped = style.overflowX !== "visible" && style.display !== "inline" && el.scrollWidth > el.clientWidth + 2;
          return clipped && el.clientWidth > 1 && !el.closest('.sr-only, [aria-hidden="true"]');
        })
        .map((el) => el.textContent?.trim().slice(0, 40)),
    );
    expect(cut, path).toEqual([]);
  }
});

test.describe("smoothness rules", () => {
  test("nothing large moves without end on the first screen", async ({ page }) => {
    for (const path of ["/", "/about", "/services", "/partnerships", "/products/unique-pdf"]) {
      await open(page, path);
      const large = await page.evaluate(() =>
        document
          .getAnimations()
          .filter((animation) => animation.effect?.getComputedTiming().iterations === Infinity)
          .map((animation) => (animation.effect as KeyframeEffect).target as Element)
          .filter((el) => {
            const box = el.getBoundingClientRect();
            const onScreen = box.top < window.innerHeight && box.bottom > 0;
            return onScreen && box.width * box.height > window.innerWidth * window.innerHeight * 0.25;
          })
          .map((el) => el.className),
      );
      expect(large, path).toEqual([]);
    }
  });

  test("no blur filters: they are slow to draw on every device", async ({ page }) => {
    for (const path of ["/", "/products", "/products/unique-pdf", "/contact", "/missing-page"]) {
      await page.goto(path);
      await page.evaluate(() => window.scrollTo(0, 400));
      const blurred = await page.evaluate(() =>
        [...document.querySelectorAll("body *")]
          .filter((el) => {
            const style = getComputedStyle(el);
            return style.filter.includes("blur") || (style.backdropFilter || "none") !== "none";
          })
          .map((el) => el.className),
      );
      expect(blurred, path).toEqual([]);
    }
  });

  test("pages are fetched when somebody is about to open them, not all at once", async ({ page, isMobile }) => {
    test.skip(!process.env.E2E_BASE_URL, "Pages are only fetched ahead in a production build");
    test.skip(isMobile, "Uses the mouse");
    const fetched: string[] = [];
    const pictures: string[] = [];
    page.on("request", (request) => {
      if (request.headers()["rsc"]) fetched.push(new URL(request.url()).pathname);
      else if (request.resourceType() === "image") pictures.push(decodeURIComponent(request.url()));
    });
    await open(page, "/");
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 500) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 60));
      }
    });
    await page.waitForTimeout(600);
    // Only the pages in the header, although the home page links to about 30.
    expect(new Set(fetched).size).toBeLessThan(10);
    expect(fetched).not.toContain("/products/unique-pdf");
    const link = page.locator('main a[href="/products/unique-pdf"]').first();
    await link.hover();
    await expect.poll(() => fetched).toContain("/products/unique-pdf");
    // Its main picture comes along, so it is there when the page opens.
    await expect.poll(() => pictures.filter((url) => /products\/unique-pdf\/.*w=(1280|1536|1920)/.test(url)).length).toBe(1);
  });

  test("on a phone a product opens with the picture that is already there", async ({ page, isMobile }) => {
    test.skip(!isMobile, "Wide screens show the picture larger than on the card");
    await open(page, "/products");
    const card = page.locator("article", { has: page.locator('a[href="/products/growx"]') });
    await card.scrollIntoViewIfNeeded();
    const picture = await card.locator("img").first().evaluate(async (img: HTMLImageElement) => {
      await img.decode();
      return img.currentSrc;
    });
    await card.locator('a[href="/products/growx"]').click();
    await expect(page).toHaveURL(/\/products\/growx$/);
    await expect(page.locator('main img[fetchpriority="high"]')).toHaveJSProperty("currentSrc", picture);
  });

  test("browsers may keep pictures", async ({ page, request }) => {
    await page.goto("/");
    const src = await page.locator('img[src^="/images/"]').first().getAttribute("src");
    expect((await request.get(src!)).headers()["cache-control"]).toMatch(/max-age=[1-9]/);
  });
});
