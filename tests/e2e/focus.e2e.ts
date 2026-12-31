import { expect, type Locator, type Page, test } from "@playwright/test";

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

  // An empty page reads the pictures, because the site itself allows no foreign image.
  const reader = await page.context().newPage();
  const seen = await reader.evaluate(
    async (pictures) => {
      const [a, b] = await Promise.all(
        pictures.map(async (picture) => {
          const image = new Image();
          image.src = `data:image/png;base64,${picture}`;
          await image.decode();
          const canvas = document.createElement("canvas");
          [canvas.width, canvas.height] = [image.width, image.height];
          const context = canvas.getContext("2d");
          if (!context) throw new Error("no canvas");
          context.drawImage(image, 0, 0);
          return context.getImageData(0, 0, image.width, image.height).data;
        }),
      );
      if (!a || !b) throw new Error("no picture");
      const light = (data: Uint8ClampedArray, at: number) => {
        const [red = 0, green = 0, blue = 0] = [0, 1, 2].map((part) => {
          const value = (data[at + part] ?? 0) / 255;
          return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
      };
      let count = 0;
      for (let at = 0; at < a.length; at += 4) {
        const [one, two] = [light(a, at), light(b, at)];
        if ((Math.max(one, two) + 0.05) / (Math.min(one, two) + 0.05) >= 3) count += 1;
      }
      return count;
    },
    [withRing.toString("base64"), without.toString("base64")],
  );
  await reader.close();
  return seen / (2 * (box.width + box.height) * 3);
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
