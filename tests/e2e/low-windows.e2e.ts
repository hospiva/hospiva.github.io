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

/** The free space between the ink of the headline and the ink of the closest label, and how many labels there are. */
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
    const labels = [...document.querySelectorAll(".waiting b")]
      .filter((label) => label.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
      .map(ink)
      .filter(({ left, right }) => left >= 0 && right <= innerWidth);
    const gaps = lines.flatMap((line) =>
      labels.map((label) =>
        Math.max(label.left - line.right, line.left - label.right, label.top - line.bottom, line.top - label.bottom),
      ),
    );
    return { lines: lines.length, labels: labels.length, gap: Math.min(...gaps) };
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
      const { lines, labels, gap } = await firstScreen(page);
      expect.soft(lines, size).toBeGreaterThan(0);
      expect.soft(labels, size).toBeGreaterThan(0);
      expect.soft(gap, size).toBeGreaterThanOrEqual(12);
      await expect
        .soft(page.locator(".hero-act").getByRole("link", { name: "Demo isteyin" }), size)
        .toBeInViewport({ ratio: 1 });
    }
  });
}

test("a phone lying on its side can read the header and the headline over the picture", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 667, height: 375 });
  for (const route of ["/fiyatlar/", "/demo/"]) {
    await page.goto(route);
    await settle(page);
    for (const [name, least] of [
      [".logo span", 4.5],
      [".menu-btn", 4.5],
      ["h1 span", 3],
    ] as const) {
      for (const text of await page.locator(`.top ${name}, .pg-head ${name}`).all()) {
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
        expect.soft(worst[Math.floor(worst.length / 20)], `${route} ${name}`).toBeGreaterThanOrEqual(least);
      }
    }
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
