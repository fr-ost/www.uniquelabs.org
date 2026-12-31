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

test("drawings and blocks move with the scroll, and end exactly in place", async ({ page, isMobile }) => {
  for (const [path, ...parts] of [
    ["/", ".move-brick", ".move-launch", ".move-ring", ".rise", ...(isMobile ? [] : [".move-mark circle"])],
    // Without the first drawing: on phones it is on the first screen.
    ["/services", ".move-launch", ".move-ring"],
  ] as const) {
    await open(page, path!);
    for (const part of parts) {
      // How far the movement is while the picture stands below, low on, and high on the screen.
      const [below, low, high] = await page.locator(part).last().evaluate(async (el) => {
        const picture = el.closest(".move-stage") ?? el.closest("svg") ?? el;
        const progress: number[] = [];
        for (const place of [1.05, 0.75, 0.15]) {
          window.scrollBy({ top: picture.getBoundingClientRect().top - innerHeight * place, behavior: "instant" });
          for (let frame = 0; frame < 3; frame++) await new Promise(requestAnimationFrame);
          progress.push(el.getAnimations()[0]?.effect?.getComputedTiming().progress ?? -1);
        }
        return progress;
      });
      expect(below, `${path} ${part} waits below the screen`).toBeLessThan(0.2);
      expect(low, `${path} ${part} is on its way`).toBeGreaterThan(below!);
      expect(low, `${path} ${part} is on its way`).toBeLessThan(1);
      expect(high, `${path} ${part} has arrived`).toBe(1);
    }
  }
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
