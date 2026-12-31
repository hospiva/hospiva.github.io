import { expect, type Page, test } from "@playwright/test";
import { fixtureRoutes, siteRoutes } from "./routes.ts";

/** The visible lines of the page. Buttons are left out, because they need the script. */
async function visibleLines(page: Page): Promise<string[]> {
  const text = await page.locator("main").evaluate((main: HTMLElement) => {
    for (const button of main.querySelectorAll("button")) button.hidden = true;
    return main.innerText;
  });
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

for (const route of [...siteRoutes, ...fixtureRoutes]) {
  test(`${route} is complete without script`, async ({ page, browser, baseURL }) => {
    await page.goto(route);
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL: baseURL ?? "" });
    const plain = await context.newPage();
    await plain.goto(route);

    const lines = await visibleLines(plain);
    expect(lines.length).toBeGreaterThan(0);
    expect((await visibleLines(page)).filter((line) => !lines.includes(line))).toEqual([]);
    await expect(plain.locator("button:visible")).toHaveCount(0);
    for (const link of await plain.locator("header nav ul a").all()) {
      const href = await link.getAttribute("href");
      await expect(plain.locator(`footer a[href="${href}"]`)).toBeVisible();
    }
    await context.close();
  });
}
