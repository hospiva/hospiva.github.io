import { expect, type Page, test } from "./browser.ts";
import { faintWords } from "./pixels.ts";

/** Shows a page in a window of this size, with its fonts and the pictures of the first screen. */
async function open(page: Page, route: string, width: number, height: number): Promise<void> {
  await page.setViewportSize({ width, height });
  await page.goto(route);
  await page.evaluate(async () => {
    await document.fonts.ready;
    const near = [...document.images].filter(
      (image) => image.checkVisibility() && image.getBoundingClientRect().top < innerHeight,
    );
    await Promise.all(near.map((image) => image.decode()));
  });
}

test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: "reduce" }));

for (const [width, height] of [
  [1280, 577],
  [1280, 648],
  [1366, 625],
  [1366, 657],
  [1536, 703],
  [1536, 730],
  [1600, 775],
  [1920, 945],
] as const)
  test(`/fiyatlar/ at ${width}x${height}: the headline stays on the wall and the sentence on the floor`, async ({
    page,
  }) => {
    await open(page, "/fiyatlar/", width, height);
    expect.soft(await faintWords(page, page.locator(".pg-price h1"), 3)).toEqual({});
    expect.soft(await faintWords(page, page.locator(".pg-price .pg-copy p"), 4.5)).toEqual({});
    await expect(page.locator(".pg-price .pg-copy p")).toBeInViewport({ ratio: 1 });
  });
