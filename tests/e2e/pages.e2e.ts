import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { fixtureRoutes, siteRoutes, widths } from "./routes.ts";

test("the build has the expected pages", () => {
  expect(siteRoutes).toEqual(
    expect.arrayContaining([
      "/",
      "/404.html",
      "/demo/",
      "/fiyatlar/",
      "/gizlilik/",
      "/hasta-verisi/",
      "/nasil-calisir/",
    ]),
  );
});

for (const route of [...siteRoutes, ...fixtureRoutes]) {
  for (const width of widths) {
    test(`${route} at ${width}px fits, has large touch targets and breaks no rule`, async ({ page, baseURL }) => {
      const { origin } = new URL(route, baseURL);
      const problems: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error") problems.push(message.text());
      });
      page.on("pageerror", (error) => problems.push(error.message));
      page.on("request", (request) => {
        const url = new URL(request.url());
        if (url.protocol.startsWith("http") && url.origin !== origin) problems.push(`foreign request: ${url.href}`);
      });
      await page.setViewportSize({ width, height: 800 });
      await page.goto(route);
      const { contentWidth, small } = await page.evaluate(() => ({
        contentWidth: document.documentElement.scrollWidth,
        small: [...document.querySelectorAll("a, button, summary, input, select, label:has(input)")]
          .filter((target) => target.checkVisibility() && getComputedStyle(target).display !== "inline")
          .filter((target) => {
            // A field inside a label is as large as its label.
            const { width, height } = (target.closest("label") ?? target).getBoundingClientRect();
            return width < 44 || height < 44;
          })
          .map((target) => target.outerHTML.slice(0, 80)),
      }));
      expect(contentWidth, "horizontal overflow").toBeLessThanOrEqual(width);
      expect(small, "touch targets under 44px").toEqual([]);
      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      expect(axe.violations.map((violation) => violation.id)).toEqual([]);
      expect(problems).toEqual([]);
    });
  }
}
