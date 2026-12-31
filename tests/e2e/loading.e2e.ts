import { expect, test } from "@playwright/test";

const KB = 1024;

test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
test.skip(({ browserName }) => browserName !== "chromium", "sizes and layout shifts are read from Chromium");

for (const route of ["/", "/fiyatlar/"]) {
  test(`${route} loads at most 700 KB on a phone before a touch and does not jump`, async ({ page }) => {
    const sizes = new Map<string, number>();
    page.on("response", (response) => {
      if (response.url().endsWith(".mp4")) return;
      void response.body().then(
        (body) => sizes.set(new URL(response.url()).pathname, body.length),
        () => sizes.set(response.url(), Infinity),
      );
    });
    await page.goto(route);
    await page.waitForLoadState("networkidle");
    const shift = await page.evaluate(
      () =>
        new Promise<number>((done) => {
          let sum = 0;
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) sum += (entry as PerformanceEntry & { value: number }).value;
          }).observe({ type: "layout-shift", buffered: true });
          setTimeout(() => done(sum), 500);
        }),
    );
    const total = [...sizes.values()].reduce((sum, size) => sum + size, 0);
    expect(total, JSON.stringify([...sizes], null, 1)).toBeLessThanOrEqual(700 * KB);
    expect(shift).toBeLessThanOrEqual(0.02);
  });
}
