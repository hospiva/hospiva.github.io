import { expect, test } from "./browser.ts";
import { luminances } from "./pixels.ts";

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

test("the focus ring of a link in a text touches no letter around it", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const route of ["/gizlilik/uygulama/", "/veri-silme/"])
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      const links = await page.locator("main :is(p, li) a").all();
      expect(links.length).toBeGreaterThan(0);
      for (const link of links) {
        await link.evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
        const box = await link.boundingBox();
        if (!box) throw new Error("A link has no box");
        const clip = { x: Math.max(0, box.x - 20), y: box.y - 20, width: box.width + 40, height: box.height + 40 };
        const picture = async () => luminances(page, await page.screenshot({ clip }));
        const hideLetters = (hidden: boolean) =>
          page.evaluate((hide) => {
            for (const part of document.querySelectorAll<HTMLElement>("main :is(h1, h2, h3, p, li)"))
              part.style.setProperty("-webkit-text-fill-color", hide ? "transparent" : "");
          }, hidden);
        const text = await picture();
        await hideLetters(true);
        const ground = await picture();
        await link.focus();
        const ringed = await picture();
        await hideLetters(false);
        await link.evaluate((node: HTMLElement) => node.blur());
        const differs = (one: number[], two: number[], at: number) => Math.abs((one[at] ?? 0) - (two[at] ?? 0)) > 0.2;
        const ring = ground.flatMap((_, at) => (differs(ground, ringed, at) ? [at] : []));
        expect(ring.length, "the ring can be seen").toBeGreaterThan(2 * box.width);
        const crossed = ring.filter((at) => differs(text, ground, at)).length;
        expect.soft(crossed, `${route} at ${width}px, ${await link.textContent()}`).toBe(0);
      }
    }
});
