import { expect, type Page, test } from "./browser.ts";
import { drawnSizes, enlarge, faults } from "./larger-text.ts";
import { siteRoutes } from "./routes.ts";

const phones = [
  [320, 640],
  [360, 740],
  [412, 840],
  [844, 390],
  [932, 430],
] as const;

for (const scale of [1, 1.3, 1.5])
  for (const route of siteRoutes)
    test(`${route}: no text lies on another or is cut with text of ${100 * scale} percent`, async ({
      page,
      browserName,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(route);
      for (const [width, height] of phones) {
        await page.setViewportSize({ width, height });
        // Chromium stands for the phones that keep the space between letters, WebKit for those that enlarge it too.
        await enlarge(page, scale, browserName === "chromium" ? "stays" : "grows");
        expect.soft(await faults(page), `${width}x${height}`).toEqual([]);
      }
    });

test("the first screen keeps its picture and its labels when a phone enlarges the text", async ({ page }) => {
  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    await page.emulateMedia({ reducedMotion });
    for (const [width, height] of phones) {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      const picture = page.locator(".hero-room");
      const labels = page.locator(".waiting li:visible");
      const [place, count] = [await picture.boundingBox(), await labels.count()];
      await enlarge(page, 1.3);
      await expect(page.locator("html")).toHaveClass(/larger/);
      expect.soft(await picture.boundingBox(), `${width}x${height}`).toEqual(place);
      expect.soft(await labels.count(), `${width}x${height}`).toBe(count);
      await enlarge(page, 1);
      await expect(page.locator("html"), "the normal size changes nothing").not.toHaveClass(/larger/);
    }
  }
});

/** The state of the page, and the place and the size of every element. */
const drawing = (page: Page) =>
  page.evaluate(() => {
    for (const animation of document.getAnimations()) animation.finish();
    return [document.documentElement, ...document.querySelectorAll("body, body *:not(.text-probe)")].map((node) => {
      const { x, y, width, height } = node.getBoundingClientRect();
      return [node.tagName, node.getAttribute("class"), node.getAttribute("style"), x, y, width, height].join(" ");
    });
  });

for (const route of siteRoutes)
  test(`${route} stays as it is where a browser enlarges the texts but not the hidden letter`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(route);
    await enlarge(page, 1.3, "grows", false);
    await expect(page.locator("html")).not.toHaveClass(/larger/);
    const withLetter = await drawing(page);
    await page.goto(route);
    await page.evaluate(() => document.querySelector(".text-probe")?.remove());
    await enlarge(page, 1.3);
    expect(await drawing(page)).toEqual(withLetter);
  });

/** When the page learned that the texts are larger, when it was painted first, and how far anything moved. */
const firstPaint = (page: Page) =>
  page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((resolve) => setTimeout(resolve, 500));
    const painted = performance.getEntriesByName("first-contentful-paint")[0]?.startTime;
    const learned = (window as Window & { learned?: number }).learned;
    return { painted, learned, moved: (window as Window & { moved?: number }).moved };
  });
const watch = (page: Page) =>
  page.addInitScript(() => {
    const seen: { learned?: number; moved: number } = Object.assign(window, { moved: 0 });
    new MutationObserver(() => {
      if (document.documentElement.matches(".larger")) seen.learned ??= performance.now();
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ["class"] });
    if (PerformanceObserver.supportedEntryTypes.includes("layout-shift"))
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) seen.moved += (entry as PerformanceEntry & { value: number }).value;
      }).observe({ type: "layout-shift", buffered: true });
  });

test("the page knows before its first paint that the letters are larger", async ({ page }) => {
  await page.route("**/boot*.js", async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()).replace("font-size: 100px", "font-size: 130px") });
  });
  await watch(page);
  for (const route of siteRoutes) {
    await page.goto(route);
    const { painted = 0, learned = Infinity } = await firstPaint(page);
    expect.soft(learned, route).toBeLessThan(painted);
  }
});

test("nothing moves after the first paint of a phone with larger text", async ({ browser, browserName, baseURL }) => {
  test.skip(browserName !== "chromium", "only Chromium can enlarge the texts by itself and measure what moves");
  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    const context = await browser.newContext({
      ...(baseURL ? { baseURL } : {}),
      isMobile: true,
      reducedMotion,
      viewport: { width: 360, height: 740 },
    });
    const page = await context.newPage();
    // The phone draws the letters larger from the start, also before the style sheets arrive.
    await page.addInitScript(() => {
      const grow = () => document.documentElement?.style.setProperty("text-size-adjust", "130%", "important");
      grow();
      new MutationObserver((_, observer) => {
        grow();
        observer.disconnect();
      }).observe(document, { childList: true });
    });
    await watch(page);
    for (const route of siteRoutes) {
      await page.goto(route);
      const { painted = 0, learned = Infinity, moved } = await firstPaint(page);
      expect.soft(await page.evaluate(() => document.documentElement.style.getPropertyValue("--grown"))).toBe("1.300");
      expect.soft(learned, `${route} ${reducedMotion}`).toBeLessThan(painted);
      // At every text size the script adds a line about the office hours to this page.
      if (route !== "/demo/") expect.soft(moved, `${route} ${reducedMotion}`).toBe(0);
    }
    await context.close();
  }
});

test("the page also answers to an app that enlarges the texts of the body only", async ({ browser, browserName }) => {
  test.skip(browserName !== "chromium", "only Chromium can enlarge the texts by itself");
  const context = await browser.newContext({ isMobile: true, viewport: { width: 360, height: 740 } });
  const page = await context.newPage();
  const html = page.locator("html");
  await page.goto("/");
  await expect(html).not.toHaveClass(/larger/);
  await page.evaluate(() => document.body.style.setProperty("text-size-adjust", "130%"));
  await expect(html).toHaveClass(/larger/);
  await page.evaluate(() => document.body.style.removeProperty("text-size-adjust"));
  await expect(html).not.toHaveClass(/larger/);
  await context.close();
});

test("a style of the visitor for the spacing or the size of every text is not taken for larger letters", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    ...(baseURL ? { baseURL } : {}),
    bypassCSP: true,
    reducedMotion: "reduce",
    viewport: { width: 360, height: 740 },
  });
  const page = await context.newPage();
  const html = page.locator("html");
  const sizes = () =>
    page
      .locator("h1, .waiting li *")
      .evaluateAll((nodes) => nodes.map((node) => Number.parseFloat(getComputedStyle(node).fontSize)));
  const spacing = "line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important";
  for (const style of [spacing, "font-size: 150% !important", "height: 150px !important", "padding: 9px !important"]) {
    await page.goto("/");
    const before = await sizes();
    await page.addStyleTag({ content: `* { ${style} } p { margin-bottom: 2em !important }` });
    await page.evaluate(async () => {
      for (let count = 0; count < 3; count++) await new Promise((resolve) => requestAnimationFrame(resolve));
    });
    await expect.soft(html, style).not.toHaveClass(/larger/);
    if (!style.startsWith("font-size")) expect.soft(await sizes(), style).toEqual(before);
    await enlarge(page, 1.3);
    await expect.soft(html, `${style}, and the phone enlarges`).toHaveAttribute("style", /--grown: ?1\.300/);
  }
  await context.close();
});

test("a row of choices keeps every choice inside when a phone enlarges the text", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const route of siteRoutes) {
    await page.goto(route);
    for (const width of [320, 360]) {
      await page.setViewportSize({ width, height: 640 });
      for (const scale of [1.3, 1.5]) {
        await enlarge(page, scale);
        const beyond = await page
          .locator(".seg")
          .evaluateAll((rows) =>
            rows.map((row) =>
              Math.max(
                0,
                ...[...row.children].map((choice) =>
                  Math.round(choice.getBoundingClientRect().right - row.getBoundingClientRect().right),
                ),
              ),
            ),
          );
        expect.soft(beyond, `${route} at ${width}px with ${scale}`).toEqual(beyond.map(() => 0));
      }
    }
  }
});

for (const [width, height] of [
  [360, 640],
  [844, 390],
  [820, 1180],
  [1100, 480],
  [1440, 900],
] as const)
  test(`no text becomes smaller when the letters are larger, ${width}x${height}`, async ({ page }) => {
    // On a low phone the headline of the first screen gives a little of its size to the words around the seats.
    const headline = width === 360 ? ".hero h1" : "";
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height });
    for (const route of siteRoutes) {
      await page.goto(route);
      await enlarge(page, 1);
      const normal = await drawnSizes(page, headline);
      expect(normal.length, route).toBeGreaterThan(20);
      for (const scale of [1.1, 1.3]) {
        await enlarge(page, scale);
        const larger = await drawnSizes(page, headline);
        const smaller = normal.flatMap(({ text, size }, index) => {
          const now = larger[index]!.size;
          return now < size - 0.1 ? [`"${text}" from ${size} to ${now}`] : [];
        });
        expect.soft(smaller, `${route} with ${scale}`).toEqual([]);
      }
    }
  });
