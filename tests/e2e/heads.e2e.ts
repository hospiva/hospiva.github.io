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

const fontSize = (page: Page, selector: string): Promise<number> =>
  page.locator(selector).evaluate((node) => Number.parseFloat(getComputedStyle(node).fontSize));

test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: "reduce" }));

for (const [width, height] of [
  [900, 600],
  [920, 880],
  [1200, 700],
  [1280, 577],
  [1280, 648],
  [1280, 720],
  [1280, 800],
  [1366, 625],
  [1366, 657],
  [1536, 703],
  [1536, 730],
  [1600, 775],
  [1920, 945],
  [2048, 1002],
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

test("the headline of /fiyatlar/ keeps its size in a low window, where it only moves up", async ({ page }) => {
  await open(page, "/fiyatlar/", 1366, 625);
  expect(await fontSize(page, ".pg-price h1")).toBeGreaterThanOrEqual(100);
});

test("the headline of the home page stays readable in a small, nearly square window", async ({ page }) => {
  await open(page, "/", 393, 400);
  expect(await fontSize(page, "#h-salon")).toBeGreaterThanOrEqual(28);
  for (const label of await page.locator(".waiting li").all()) await expect(label).not.toBeInViewport();
});

test("the headline of the home page gets the room of the sentence in a low, narrow window", async ({ page }) => {
  await open(page, "/", 390, 525);
  expect(await fontSize(page, "#h-salon")).toBeGreaterThanOrEqual(28);
});

test("the labels of the home page are over their seats or out of the window, never half of both", async ({ page }) => {
  await open(page, "/", 390, 472);
  for (const [width, middle] of [
    [360, 464],
    [363, 465],
    [390, 472],
    [393, 473],
    [430, 484],
    [441, 488],
  ] as const)
    for (const height of [middle - 1, middle, middle + 1]) {
      await page.setViewportSize({ width, height });
      const astray = await page.locator(".waiting li").evaluateAll((labels) =>
        labels.flatMap((label, index) => {
          const { left, right } = label.getBoundingClientRect();
          const seat = document.querySelector(`.off-${index + 1}`)?.getBoundingClientRect();
          if (!seat) throw new Error("A label has no seat");
          const aside = Math.round((left + right - seat.left - seat.right) / 2);
          const over = left >= 0 && right <= innerWidth && Math.abs(aside) <= 20;
          return over || left >= innerWidth ? [] : [`label ${index + 1} is ${aside}px beside its seat`];
        }),
      );
      expect.soft(astray, `${width}x${height}`).toEqual([]);
    }
  // The window closest to the switch in which the labels still stay.
  await page.setViewportSize({ width: 346, height: 460 });
  for (const label of await page.locator(".waiting li").all())
    await expect.soft(label, "346x460").toHaveCSS("margin-left", "0px");
});

test("the phone button of the first screen stays left of the light from the door", async ({ page }) => {
  for (const [width, height] of [
    [1280, 672],
    [1284, 676],
    [1280, 720],
  ] as const) {
    await open(page, "/", width, height);
    const call = page.locator(".hero-act a[href^='tel:']");
    expect.soft(await faintWords(page, call, 4.5), `${width}x${height}`).toEqual({});
  }
});
