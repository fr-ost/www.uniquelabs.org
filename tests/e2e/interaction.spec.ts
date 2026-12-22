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

  test("the company menu closes when the keyboard moves on", async ({ page, isMobile }) => {
    test.skip(isMobile, "The dropdown is a desktop control");
    await open(page, "/");
    const primary = page.getByRole("navigation", { name: "Primary" });
    const button = primary.getByRole("button", { name: /Company/ });
    await button.focus();
    await page.keyboard.press("Enter");
    await expect(button).toHaveAttribute("aria-expanded", "true");
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab");
      if (!(await page.evaluate(() => !!document.activeElement?.closest('nav[aria-label="Primary"]')))) break;
    }
    await expect(button).toHaveAttribute("aria-expanded", "false");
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

test.describe("content that comes into view", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await expect.poll(() => page.locator('[data-reveal="hidden"]').count()).toBeGreaterThan(5);
  });

  test("moves into place when somebody scrolls calmly", async ({ page }) => {
    await page.waitForTimeout(500);
    const moving = await page.locator('[data-reveal="hidden"]').first().evaluate(async (el) => {
      el.scrollIntoView({ block: "center", behavior: "instant" });
      for (let frame = 0; frame < 120; frame++) {
        await new Promise(requestAnimationFrame);
        if (el.getAnimations().length > 0) return true;
      }
      return false;
    });
    expect(moving).toBe(true);
  });

  test("is simply there when somebody scrolls quickly", async ({ page }) => {
    const missing = await page.evaluate(async () => {
      const blocks = [...document.querySelectorAll("[data-reveal]")];
      let seen = 0;
      let faint = 0;
      for (let step = 0; step < 14; step++) {
        window.scrollBy({ top: window.innerHeight * 0.4, behavior: "instant" });
        for (let frame = 0; frame < 3; frame++) await new Promise(requestAnimationFrame);
        for (const block of blocks) {
          const { top, bottom } = block.getBoundingClientRect();
          if (bottom <= 0 || top >= window.innerHeight) continue;
          seen++;
          if (Number(getComputedStyle(block).opacity) < 0.9) faint++;
        }
      }
      return { seen, part: faint / seen };
    });
    expect(missing.seen).toBeGreaterThan(20);
    // It was above 0.9 when every block faded in, however fast the page went by.
    expect(missing.part).toBeLessThan(0.3);
  });
});

test("printing shows every section", async ({ page }) => {
  await open(page, "/");
  // There are sections waiting to scroll into view; on paper they must not be blank.
  await expect.poll(() => page.locator('[data-reveal="hidden"]').count()).toBeGreaterThan(5);
  await page.emulateMedia({ media: "print" });
  const blank = await page.locator("[data-reveal]").evaluateAll((all) => all.filter((el) => getComputedStyle(el).opacity !== "1").length);
  expect(blank).toBe(0);
});

test("nothing is cut off on the smallest phones", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const path of ["/products", "/contact", "/partnerships", "/services/chrome-extension-development"]) {
    await open(page, path);
    const cut = await page.locator("main :is(h1, h2, h3, a, span, p, li)").evaluateAll((all) =>
      all
        .filter((el) => {
          const style = getComputedStyle(el);
          const clipped = style.overflowX !== "visible" && style.display !== "inline" && el.scrollWidth > el.clientWidth + 2;
          return clipped && el.clientWidth > 1 && !el.closest('.marquee, .sr-only, [aria-hidden="true"]');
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
    page.on("request", (request) => {
      if (request.headers()["rsc"]) fetched.push(new URL(request.url()).pathname);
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
  });

  test("browsers may keep pictures", async ({ page, request }) => {
    await page.goto("/");
    const src = await page.locator('img[src^="/images/"]').first().getAttribute("src");
    expect((await request.get(src!)).headers()["cache-control"]).toMatch(/max-age=[1-9]/);
  });
});
