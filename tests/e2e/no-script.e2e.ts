import { expect, type Page, test } from "@playwright/test";
import { siteRoutes } from "./routes.ts";

/**
 * The visible lines of the page without the parts that need the script.
 * Upper case comes from the style sheet and is the same in both.
 */
async function visibleLines(page: Page): Promise<string[]> {
  const text = await page.locator("main").evaluate((main: HTMLElement) => {
    for (const part of main.querySelectorAll<HTMLElement>("button, .script-only, [data-office-now]")) part.remove();
    // The guided offer starts empty. Without script the finished offer stands there.
    main.querySelector(".mo-wide .side")?.remove();
    for (const details of main.querySelectorAll("details")) details.open = true;
    return main.innerText;
  });
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

for (const route of siteRoutes) {
  test(`${route} is complete without script`, async ({ page, browser, baseURL }) => {
    // With reduced motion the script leaves the finished state of every scene.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(route);
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL: baseURL ?? "" });
    const plain = await context.newPage();
    await plain.goto(route);

    const lines = await visibleLines(plain);
    expect(lines.length).toBeGreaterThan(0);
    expect((await visibleLines(page)).filter((line) => !lines.includes(line))).toEqual([]);
    // What cannot work is not offered: such controls are hidden or disabled.
    await expect(plain.locator("button:visible:enabled, input:visible:enabled")).toHaveCount(0);
    for (const link of await plain.locator("header nav ul a").all()) {
      const href = await link.getAttribute("href");
      await expect(plain.locator(`footer a[href="${href}"]`)).toBeVisible();
    }
    await context.close();
  });
}
