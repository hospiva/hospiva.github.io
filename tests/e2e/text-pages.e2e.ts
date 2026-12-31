import { expect, test } from "./browser.ts";

for (const route of ["/gizlilik/uygulama/", "/veri-silme/"])
  for (const [width, height] of [
    [390, 844],
    [1440, 900],
  ] as const)
    test(`${route} at ${width}px: the titles stand below the header, which gets its ground on the way down`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height });
      await page.goto(route);
      const header = page.locator("[data-header]");
      const top = async (selector: string) => (await page.locator(selector).boundingBox())?.y ?? 0;
      const { height: edge = 0 } = (await header.boundingBox()) ?? {};
      expect(edge).toBeGreaterThan(0);

      expect(await top("h1")).toBeGreaterThanOrEqual(edge);
      await expect(header).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");

      await page.getByRole("link", { name: "English" }).click();
      await expect(page.locator("#h-english")).toBeInViewport({ ratio: 1 });
      expect(await top("#h-english")).toBeGreaterThanOrEqual(edge);
      await expect(header).toHaveCSS("background-color", "rgb(255, 255, 255)");
    });
