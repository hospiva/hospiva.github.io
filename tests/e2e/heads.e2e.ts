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

for (const [state, time] of [
  ["open", "2026-12-30T10:00:00+03:00"],
  ["closed", "2026-12-30T19:00:00+03:00"],
] as const)
  test(`/demo/ on a tablet lying on its side: the office hours can be read while the office is ${state}`, async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date(time));
    for (const [width, height] of [
      [1080, 736],
      [1180, 746],
      [1194, 760],
    ] as const) {
      await open(page, "/demo/", width, height);
      const hours = page.locator(".now");
      await expect(hours).toHaveText(state === "open" ? /arayabilirsiniz/ : /mesai dışı/);
      expect.soft(await faintWords(page, hours, 4.5), `${width}x${height}`).toEqual({});
    }
  });

test("/demo/ on a phone lying on its side: the phone button can be read and both buttons are in the window", async ({
  page,
}) => {
  for (const [width, height] of [
    [667, 375],
    [740, 360],
  ] as const) {
    await open(page, "/demo/", width, height);
    const call = page.locator(".pg-talk .cta a[href^='tel:']");
    expect.soft(await faintWords(page, call, 4.5), `${width}x${height}`).toEqual({});
  }
  await open(page, "/demo/", 568, 320);
  const buttons = await page.locator(".pg-talk .cta a").all();
  expect(buttons).toHaveLength(2);
  for (const button of buttons) {
    await expect.soft(button).toBeInViewport({ ratio: 1 });
    expect.soft((await button.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  }
});

test("the headline of the home page stays readable in a small, nearly square window", async ({ page }) => {
  await open(page, "/", 393, 400);
  const size = await page.locator("#h-salon").evaluate((node) => Number.parseFloat(getComputedStyle(node).fontSize));
  expect(size).toBeGreaterThanOrEqual(28);
  for (const label of await page.locator(".waiting li").all()) await expect(label).not.toBeInViewport();
});

test("the phone button of the first screen stays left of the light from the door", async ({ page }) => {
  await open(page, "/", 1280, 720);
  expect(await faintWords(page, page.locator(".hero-act a[href^='tel:']"), 4.5)).toEqual({});
});
