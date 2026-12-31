import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const routes = ["/", "/404.html"];
const widths = [320, 360, 390, 430, 768, 1440];

for (const route of routes) {
  test(`${route} fits every width, has large touch targets and breaks no rule`, async ({ page, baseURL }) => {
    const problems: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") problems.push(message.text());
    });
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (url.protocol.startsWith("http") && url.origin !== baseURL) problems.push(`foreign request: ${url.href}`);
    });
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(route);
      const { contentWidth, small } = await page.evaluate(() => ({
        contentWidth: document.documentElement.scrollWidth,
        small: [...document.querySelectorAll("a, button, summary")]
          .filter((target) => target.checkVisibility() && getComputedStyle(target).display !== "inline")
          .filter((target) => {
            const { width, height } = target.getBoundingClientRect();
            return width < 44 || height < 44;
          })
          .map((target) => target.outerHTML.slice(0, 80)),
      }));
      expect(contentWidth, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(width);
      expect(small, `touch targets under 44px at ${width}px`).toEqual([]);
      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      expect(axe.violations.map((violation) => violation.id)).toEqual([]);
    }
    expect(problems).toEqual([]);
  });
}
