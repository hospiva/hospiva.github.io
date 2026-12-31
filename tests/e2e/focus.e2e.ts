import { expect, type Locator, type Page, test } from "./browser.ts";
import { contrast, luminances } from "./pixels.ts";

/**
 * How much of the focus ring can be seen: the pixels that change by at least 3:1 when the ring is hidden,
 * as a share of the area the ring should cover.
 */
async function ringShare(page: Page, target: Locator): Promise<number> {
  await target.evaluate((node: HTMLElement) => {
    node.scrollIntoView({ block: "center", behavior: "instant" });
    node.focus({ preventScroll: true });
  });
  await expect(target).toBeFocused();
  const box = await target.boundingBox();
  if (!box) throw new Error("The focused element has no box");
  const view = page.viewportSize();
  if (!view) throw new Error("The page has no size");
  const reach = 8;
  const x = Math.max(0, Math.floor(box.x - reach));
  const y = Math.max(0, Math.floor(box.y - reach));
  const clip = {
    x,
    y,
    width: Math.min(view.width, Math.ceil(box.x + box.width + reach)) - x,
    height: Math.min(view.height, Math.ceil(box.y + box.height + reach)) - y,
  };
  const withRing = await page.screenshot({ clip });
  await target.evaluate((node: HTMLElement) => node.style.setProperty("outline-color", "transparent", "important"));
  const without = await page.screenshot({ clip });
  await target.evaluate((node: HTMLElement) => node.style.removeProperty("outline-color"));

  const [seen, hidden] = [await luminances(page, withRing), await luminances(page, without)];
  const count = seen.filter((light, at) => contrast(light, hidden[at] ?? light) >= 3).length;
  return count / (2 * (box.width + box.height) * 3);
}

test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: "reduce" }));

for (const width of [1000, 1440])
  test(`the ring is visible on the highlighted package at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/fiyatlar/");
    expect(await ringShare(page, page.locator(".col-featured .btn"))).toBeGreaterThan(0.7);
  });

for (const route of ["/fiyatlar/", "/demo/", "/"])
  test(`the ring is visible in the open phone menu of ${route}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(route);
    await page.locator(".menu-btn").press("Enter");
    const links = page.locator("[data-header] a:visible");
    expect(await links.count()).toBeGreaterThan(5);
    for (const target of [page.locator(".menu-btn"), ...(await links.all())])
      expect(await ringShare(page, target), await target.innerText()).toBeGreaterThan(0.7);
  });

for (const width of [390, 768, 899, 1440])
  test(`the ring is visible below the film at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const film = page.locator("#film");
    const targets = [film.locator("summary"), ...(width < 900 ? await film.locator(".film-ctl button").all() : [])];
    for (const target of targets) expect(await ringShare(page, target), await target.innerText()).toBeGreaterThan(0.7);
  });

test("the ring is visible on every kind of ground", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  for (const place of ["#film", "#ekran", "#teklif", "#onay", "#yetki", "#fiyatlar", "#sorular", "footer"]) {
    const target = page.locator(place).locator("a:visible, button:visible:enabled, summary:visible").last();
    expect(await ringShare(page, target), place).toBeGreaterThan(0.6);
  }
});

for (const [route, width] of [
  ["/demo/", 1000],
  ["/demo/", 1440],
  ["/demo/", 1920],
  ["/fiyatlar/", 1440],
] as const)
  test(`the ring is visible on the header links over the picture of ${route} at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(route);
    const links = page.locator("[data-header] a:visible");
    expect(await links.count()).toBeGreaterThan(4);
    for (const target of await links.all())
      expect.soft(await ringShare(page, target), await target.innerText()).toBeGreaterThan(0.7);
  });
