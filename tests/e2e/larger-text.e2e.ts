import { expect, test } from "./browser.ts";
import { enlarge, faults } from "./larger-text.ts";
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
