import { expect, type Page, test } from "./browser.ts";
import { siteRoutes } from "./routes.ts";
import { contrast, luminances } from "./pixels.ts";

const windows = [
  [375, 553],
  [360, 560],
  [375, 629],
  [390, 651],
  [393, 659],
  [390, 664],
  [402, 681],
  [844, 390],
  [667, 375],
  [932, 430],
  [1366, 625],
  [1366, 657],
  [1536, 730],
] as const;

/** The opening scene is over, and the page is drawn for its new size. */
const settle = (page: Page) =>
  page.evaluate(async () => {
    await document.fonts.ready;
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    await frame();
    for (const animation of document.getAnimations()) animation.finish();
    await frame();
    await frame();
  });

/**
 * The free space between the ink of the headline and the ink of the closest label, and between a label and the closest
 * text or button at the bottom, and how many labels there are.
 */
const firstScreen = (page: Page) =>
  page.evaluate(() => {
    const canvas = document.createElement("canvas").getContext("2d");
    if (!canvas) throw new Error("no canvas");
    const ink = (node: Element) => {
      const style = getComputedStyle(node);
      canvas.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const range = document.createRange();
      range.selectNodeContents(node);
      const box = range.getBoundingClientRect();
      const text = canvas.measureText(node.textContent?.trim() ?? "");
      const baseline = box.top + (box.height + text.fontBoundingBoxAscent - text.fontBoundingBoxDescent) / 2;
      return {
        left: box.left,
        right: box.right,
        top: baseline - text.actualBoundingBoxAscent,
        bottom: baseline + text.actualBoundingBoxDescent,
      };
    };
    const lines = [...document.querySelectorAll("#h-salon span")].map(ink);
    const shown = (selector: string) =>
      [...document.querySelectorAll(selector)].filter((node) =>
        node.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
      );
    const labels = shown(".waiting b")
      .map(ink)
      .filter(({ left, right }) => left >= 0 && right <= innerWidth);
    const gaps = lines.flatMap((line) =>
      labels.map((label) =>
        Math.max(label.left - line.right, line.left - label.right, label.top - line.bottom, line.top - label.bottom),
      ),
    );
    const below = shown(".hero-act p, .hero-act a").map((node) => node.getBoundingClientRect());
    const rooms = shown(".waiting li")
      .map((label) => label.getBoundingClientRect())
      .flatMap((label) =>
        below.map((text) =>
          Math.max(text.top - label.bottom, label.top - text.bottom, text.left - label.right, label.left - text.right),
        ),
      );
    return { lines: lines.length, labels: labels.length, gap: Math.min(...gaps), room: Math.min(...rooms) };
  });

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`a low window keeps the headline, the waiting times and the button apart, motion ${reducedMotion}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/");
    for (const [width, height] of windows) {
      const size = `${width}x${height}`;
      await page.setViewportSize({ width, height });
      await settle(page);
      const { lines, labels, gap, room } = await firstScreen(page);
      expect.soft(lines, size).toBeGreaterThan(0);
      expect.soft(labels, size).toBeGreaterThan(0);
      expect.soft(gap, size).toBeGreaterThanOrEqual(12);
      expect.soft(room, `${size}, below the labels`).toBeGreaterThanOrEqual(12);
      await expect
        .soft(page.locator(".hero-act").getByRole("link", { name: "Demo isteyin" }), size)
        .toBeInViewport({ ratio: 1 });
    }
  });
}

test("the header and the headline can be read over the picture in low windows", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [route, width, height] of [
    ["/fiyatlar/", 667, 375],
    ["/fiyatlar/", 1366, 625],
    ["/fiyatlar/", 1536, 703],
    ["/demo/", 667, 375],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto(route);
    await settle(page);
    const measured = new Set<string>();
    for (const [name, least] of [
      [".logo span", 4.5],
      [".menu-btn", 4.5],
      ["h1 span", 3],
    ] as const) {
      for (const text of await page.locator(`.top ${name}, .pg-head ${name}`).all()) {
        if (!(await text.isVisible())) continue;
        measured.add(name);
        const box = await text.boundingBox();
        if (!box) throw new Error(`${name} has no box`);
        const ink = await text.evaluate((node) => {
          const [red, green, blue] = getComputedStyle(node).color.match(/[\d.]+/g) ?? [];
          return `rgb(${red} ${green} ${blue})`;
        });
        await text.evaluate((node: HTMLElement) => node.style.setProperty("visibility", "hidden"));
        const ground = await luminances(page, await page.screenshot({ clip: box }));
        const plate = await page.evaluateHandle((color) => {
          const sheet = document.createElement("div");
          Object.assign(sheet.style, { position: "fixed", inset: "0", zIndex: "99", background: color });
          document.body.append(sheet);
          return sheet;
        }, ink);
        const [letter = 0] = await luminances(page, await page.screenshot({ clip: box }));
        await plate.evaluate((sheet) => sheet.remove());
        // The darkest or brightest speck of a photograph does not decide, one pixel in twenty does.
        const worst = ground.map((light) => contrast(light, letter)).toSorted((a, b) => a - b);
        expect
          .soft(worst[Math.floor(worst.length / 20)], `${route} ${width}x${height} ${name}`)
          .toBeGreaterThanOrEqual(least);
      }
    }
    // The menu button is only there where the links do not fit.
    expect
      .soft([...measured], `${route} ${width}x${height}`)
      .toEqual(expect.arrayContaining([".logo span", "h1 span"]));
  }
});

test("a phone lying on its side gets the wide picture of the person, an upright one the tall picture", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [width, height, file] of [
    [667, 375, /\/sophie\.[^/]*avif$/],
    [844, 390, /\/sophie\.[^/]*avif$/],
    [932, 430, /\/sophie\.[^/]*avif$/],
    [390, 844, /\/sophie-m\.[^/]*avif$/],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await expect(page.locator(".sophie-pic img"), `${width}x${height}`).toHaveJSProperty("complete", true);
    const source = await page.locator(".sophie-pic img").evaluate((image: HTMLImageElement) => image.currentSrc);
    expect.soft(source, `${width}x${height}`).toMatch(file);
  }
});

test("text and controls stay clear of the camera cutout of a phone lying on its side", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "only Chromium can pretend to have a cutout");
  const inset = 59;
  const devtools = await page.context().newCDPSession(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 844, height: 390 });
  await devtools.send("Emulation.setSafeAreaInsetsOverride", { insets: { left: inset, right: inset, bottom: 21 } });
  for (const route of siteRoutes) {
    await page.goto(route);
    const covered = await page.evaluate((edge) => {
      const found: string[] = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const add = (box: DOMRect, name: string, hang = 0) => {
        if (box.width > 1 && (box.left < edge - hang || box.right > innerWidth - edge)) found.push(name);
      };
      while (walker.nextNode()) {
        const text = walker.currentNode;
        if (!text.textContent?.trim() || !text.parentElement?.checkVisibility({ visibilityProperty: true })) continue;
        if (text.parentElement.closest(".vh, .skip")) continue;
        const range = document.createRange();
        range.selectNodeContents(text);
        // The box of large type hangs a little into the margin, so that its ink stands on the edge.
        const hang = 0.05 * Number.parseFloat(getComputedStyle(text.parentElement).fontSize);
        add(range.getBoundingClientRect(), text.textContent.trim(), hang);
      }
      for (const control of document.querySelectorAll("a, button, summary"))
        if (control.checkVisibility({ visibilityProperty: true }) && !control.matches(".skip"))
          add(control.getBoundingClientRect(), `${control.tagName} ${control.textContent.trim()}`);
      return found;
    }, inset);
    expect.soft(covered, route).toEqual([]);
  }
});
