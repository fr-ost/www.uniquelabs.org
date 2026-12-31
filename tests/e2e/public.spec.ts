import { expect, test } from "@playwright/test";

const ROUTES = [
  "/",
  "/about",
  "/products",
  "/projects",
  "/partnerships",
  "/team",
  "/journey",
  "/services",
  "/contact",
  "/privacy",
  "/terms",
  "/press",
  "/insights",
  // One of each kind of detail page
  "/services/koc-marketing",
  "/products/growx",
  "/team/shahriar-ahmed",
];

test.describe("public website", () => {
  for (const route of ROUTES) {
    test(`renders ${route} without errors or horizontal overflow`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error" && !/Download the React DevTools/.test(message.text())) errors.push(message.text());
      });
      const response = await page.goto(route, { waitUntil: "networkidle" });
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();
      await expect(page.locator("header")).toBeVisible();
      await expect(page.locator("footer")).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      // One main heading, and no skipped levels below it.
      const levels = await page.locator("h1, h2, h3, h4, h5, h6").evaluateAll((all) => all.map((el) => Number(el.localName[1])));
      expect(levels.filter((level) => level === 1)).toHaveLength(1);
      levels.forEach((level, i) => {
        if (i > 0) expect(level, `heading ${i + 1} of ${levels.join(" ")}`).toBeLessThanOrEqual(levels[i - 1]! + 1);
      });
      expect(errors).toEqual([]);
    });
  }

  test("sends security headers", async ({ request }) => {
    const response = await request.get("/");
    const headers = response.headers();
    expect(headers["content-security-policy"]).toContain("default-src 'self'");
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(headers["content-security-policy"]).toContain("object-src 'none'");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    // Chrome prints a warning in every visitor's console for names it does not know.
    expect(headers["permissions-policy"]).toContain("camera=()");
    expect(headers["permissions-policy"]).not.toMatch(/browsing-topics|interest-cohort/);
  });

  test("returns a real 404 for unknown pages and items", async ({ page }) => {
    expect((await page.goto("/this-page-does-not-exist"))?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: /doesn.t exist/i })).toBeVisible();
    expect((await page.goto("/products/not-a-real-product"))?.status()).toBe(404);
    expect((await page.goto("/projects/not-a-real-project"))?.status()).toBe(404);
  });

  test("redirects retired URLs", async ({ request }) => {
    const old = await request.get("/collaborations", { maxRedirects: 0 });
    expect(old.status()).toBe(308);
    expect(old.headers()["location"]).toMatch(/\/partnerships$/);
    const wwd = await request.get("/what-we-do", { maxRedirects: 0 });
    expect(wwd.status()).toBe(308);
    expect(wwd.headers()["location"]).toMatch(/\/services$/);
    const admin = await request.get("/admin", { maxRedirects: 0 });
    expect([307, 308]).toContain(admin.status());
  });

  test("exposes SEO essentials", async ({ page, request }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Unique Labs/);
    expect(await page.locator('meta[name="description"]').getAttribute("content")).toBeTruthy();
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(canonical).toMatch(/^https?:\/\/[^/]+\/?$/);
    expect(await page.locator('meta[property="og:image"]').first().getAttribute("content")).toContain("/og/");
    const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(jsonLd.some((text) => text.includes('"Organization"'))).toBe(true);
    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    const sitemapXml = await sitemap.text();
    expect(sitemapXml).toContain("/products</loc>");
    expect(sitemapXml).not.toContain("?status=");
    const robots = await request.get("/robots.txt");
    expect(await robots.text()).toMatch(/Sitemap: /);
    const favicon = await request.get("/favicon.ico");
    expect(favicon.status()).toBe(200);
    const og = await request.get("/og/projects");
    expect(og.headers()["content-type"]).toBe("image/png");
  });

  test("an empty Projects page stays out of search results", async ({ page, request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    await page.goto("/projects");
    const robots = await page.locator('meta[name="robots"]').getAttribute("content");
    // While there are no case studies the page is noindex and not in the sitemap.
    if (!sitemap.includes("/projects</loc>")) expect(robots).toContain("noindex");
    else expect(robots ?? "").not.toContain("noindex");
  });

  test("an empty Insights hub stays out of search results and the footer", async ({ page, request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    await page.goto("/insights");
    const robots = await page.locator('meta[name="robots"]').getAttribute("content");
    if (!sitemap.includes("/insights</loc>")) {
      expect(robots).toContain("noindex");
      await expect(page.locator('footer a[href="/insights"]')).toHaveCount(0);
    }
    expect(await page.locator('link[rel="alternate"][type="application/rss+xml"]').getAttribute("href")).toContain("/insights/feed.xml");
    const feed = await request.get("/insights/feed.xml");
    expect(feed.status()).toBe(200);
    expect(await feed.text()).toContain("<rss");
  });

  test("titles and key text use no em or en dashes", async ({ page, request }) => {
    for (const route of ["/", "/about", "/partnerships", "/services/koc-marketing", "/products/unique-pdf", "/press", "/missing-page"]) {
      await page.goto(route);
      const title = await page.title();
      expect(title, route).not.toMatch(/[\u2013\u2014]/);
      expect(title, route).toMatch(/Unique Labs/);
      const text = await page.locator("main").innerText();
      expect(text, route).not.toMatch(/[\u2013\u2014]/);
    }
    for (const file of ["/llms.txt", "/llms-full.txt"]) {
      const res = await request.get(file);
      expect(res.status()).toBe(200);
      expect(await res.text()).not.toMatch(/[\u2013\u2014]/);
    }
  });

  test("stats show their real numbers without waiting for animation", async ({ page }) => {
    await page.goto("/");
    // Read straight after load: numbers must already be the real values, not 0.
    const values = await page.locator("main dl dd").allInnerTexts();
    const numbers = values.map((v) => Number.parseInt(v.replace(/[^0-9]/g, ""), 10)).filter((n) => !Number.isNaN(n));
    expect(numbers.length).toBeGreaterThan(0);
    for (const n of numbers) expect(n).toBeGreaterThan(0);
  });

  test("the press page offers logo files that exist", async ({ page, request }) => {
    await page.goto("/press");
    const hrefs = await page.locator("a[download]").evaluateAll((links) => links.map((l) => l.getAttribute("href")));
    expect(hrefs.length).toBeGreaterThan(0);
    for (const href of hrefs) expect((await request.get(href!)).status(), href!).toBe(200);
  });

  test("navigation works on every viewport", async ({ page, isMobile }) => {
    await page.goto("/");
    if (isMobile) {
      await page.getByRole("button", { name: "Open menu" }).click();
      const menu = page.getByRole("dialog", { name: "Site navigation" });
      await expect(menu).toBeVisible();
      await menu.getByRole("link", { name: /^Team/ }).click();
    } else {
      await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Team" }).click();
    }
    await expect(page).toHaveURL(/\/team$/);
    await expect(page.locator("h1")).toContainText(/people behind/);
  });

  test("the top menu opens every page and the ball marks where you are", async ({ page, isMobile }) => {
    test.skip(isMobile, "The top menu only exists on wide screens");
    await page.goto("/");
    const menu = page.getByRole("navigation", { name: "Primary" });
    const pages = await menu.getByRole("link").evaluateAll((links) => links.map((link) => link.getAttribute("href")!));
    expect(pages.length).toBeGreaterThanOrEqual(6);
    for (const path of pages) {
      const link = menu.locator(`a[href="${path}"]`);
      await link.click();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(link).toHaveAttribute("aria-current", "page");
      // Away from the menu the ball comes to rest under the open page.
      await page.mouse.move(400, 500);
      await expect
        .poll(() =>
          menu.evaluate((nav) => {
            const middle = (el: Element) => el.getBoundingClientRect().left + el.getBoundingClientRect().width / 2;
            return Math.abs(middle(nav.querySelector("[aria-current]")!) - middle(nav.querySelector('li[role="presentation"]')!));
          }),
        )
        .toBeLessThan(1.5);
    }
  });

  test("products link to their own site with a Product Page button", async ({ page }) => {
    await page.goto("/products/rowlio");
    const button = page.getByRole("link", { name: /^Product Page/ }).first();
    await expect(button).toHaveAttribute("href", "https://rowlio.uniquelabs.org");
    // The address itself is not shown as link text anywhere on the page.
    await expect(page.getByRole("link", { name: /rowlio\.uniquelabs\.org/ })).toHaveCount(0);

    await page.goto("/products");
    await expect(page.getByRole("link", { name: /^Product Page/ })).toHaveCount(9);
  });

  test("product filters work in the browser and can be shared as a link", async ({ page }) => {
    await page.goto("/products");
    const cards = page.locator('section[aria-label="Product directory"] ul > li');
    const total = await cards.count();
    expect(total).toBeGreaterThan(1);
    await page.getByRole("group", { name: "Filter by status" }).getByRole("link", { name: "Beta" }).click();
    await expect(page).toHaveURL(/\/products\?status=BETA$/);
    await expect(cards).not.toHaveCount(total);
    const filtered = await cards.count();
    await expect(page.getByText(`${filtered} of ${total} products`)).toBeVisible();
    expect(filtered).toBeGreaterThan(0);
    expect(filtered).toBeLessThan(total);
    // The same view opens from the address alone.
    await page.goto("/products?status=BETA");
    await expect(cards).toHaveCount(filtered);
  });

  test("every service has its own page, linked from /services", async ({ page }) => {
    await page.goto("/services");
    const cards = page.locator('a[href^="/services/"]');
    expect(await cards.count()).toBeGreaterThanOrEqual(8);
    await page.locator('a[href="/services/koc-marketing"]').first().click();
    await expect(page).toHaveURL(/\/services\/koc-marketing$/);
    await expect(page.locator("h1")).toContainText(/KOC marketing/i);
    await expect(page.getByRole("heading", { name: /Priced per project/ })).toBeVisible();
    const jsonLd = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(" ");
    expect(jsonLd).toContain('"FAQPage"');
    expect(jsonLd).toContain('"Service"');
  });

  test("keyboard users can skip to the content", async ({ page, isMobile }) => {
    test.skip(isMobile, "Keyboard navigation is a desktop concern");
    await page.goto("/about");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
  });
});
