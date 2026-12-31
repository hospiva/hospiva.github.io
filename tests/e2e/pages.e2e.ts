import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "./browser.ts";
import { siteRoutes, widths } from "./routes.ts";

const rules = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"];

async function brokenRules(page: Page): Promise<string[]> {
  // Halfway through a transition a colour is neither the old nor the new one.
  await page.evaluate(() => Promise.allSettled(document.getAnimations().map((animation) => animation.finished)));
  const { violations } = await new AxeBuilder({ page }).withTags(rules).analyze();
  return violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target.join(" ")).join(", ")}`);
}

test("the build has the expected pages", () => {
  expect(siteRoutes).toEqual(
    expect.arrayContaining([
      "/",
      "/404.html",
      "/demo/",
      "/fiyatlar/",
      "/gizlilik/",
      "/gizlilik/uygulama/",
      "/hasta-verisi/",
      "/nasil-calisir/",
      "/veri-silme/",
    ]),
  );
});

for (const route of siteRoutes) {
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
            // A field inside a label is as large as its label, a tooth reaches up to its invisible edge.
            const box = (target.closest("label") ?? target).getBoundingClientRect();
            const edge = target.matches("[data-tooth]") ? getComputedStyle(target, "::after") : null;
            const width = Math.max(box.width, edge ? parseFloat(edge.width) : 0);
            const height = Math.max(box.height, edge ? parseFloat(edge.height) : 0);
            return width < 44 || height < 44;
          })
          .map((target) => `${target.outerHTML.slice(0, 80)} ${target.getBoundingClientRect().width}`),
      }));
      expect(contentWidth, "horizontal overflow").toBeLessThanOrEqual(width);
      expect(small, "touch targets under 44px").toEqual([]);
      expect(await brokenRules(page)).toEqual([]);
      expect(problems).toEqual([]);
    });
  }

  for (const width of [390, 1440]) {
    test(`${route} at ${width}px breaks no rule with reduced motion`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height: 800 });
      await page.goto(route);
      expect(await brokenRules(page)).toEqual([]);
    });
  }
}

// A phone of 390 px at 150 percent.
test("the pages also fit when a phone enlarges them", async ({ page }) => {
  await page.setViewportSize({ width: 260, height: 560 });
  for (const route of siteRoutes) {
    await page.goto(route);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), route).toBeLessThanOrEqual(260);
  }
});
