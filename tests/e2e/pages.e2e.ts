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

/** Makes every letter larger, as the text size of a browser does. */
const enlarge = (page: Page, scale: number) =>
  page.evaluate(async (by) => {
    await document.fonts.ready;
    const nodes = [...document.querySelectorAll<HTMLElement>("body, body *")];
    const sizes = nodes.map((node) => Number.parseFloat(getComputedStyle(node).fontSize));
    for (const [index, node] of nodes.entries())
      node.style?.setProperty("font-size", `${by * (sizes[index] ?? 0)}px`, "important");
  }, scale);

/** The texts in this part of the page that leave the window. */
const cutTexts = (page: Page, within: string) =>
  page.locator(within).evaluateAll((parts) =>
    parts.flatMap((part) => {
      const found: string[] = [];
      const walker = document.createTreeWalker(part, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const range = document.createRange();
        range.selectNodeContents(walker.currentNode);
        const right = Math.max(...[...range.getClientRects()].map((box) => box.right));
        if (right > innerWidth) found.push(`${walker.currentNode.textContent?.trim()} ends at ${Math.round(right)}px`);
      }
      return found;
    }),
  );

// Larger text alone is not the same as a smaller window: the rules for small windows do not help it.
for (const route of ["/gizlilik/uygulama/", "/veri-silme/"])
  for (const width of [320, 390])
    test(`${route} at ${width}px keeps its text in the window with text of 200 percent`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(route);
      await enlarge(page, 2);
      expect(await cutTexts(page, "main")).toEqual([]);
    });

test("the prices of the home page stay in the window of a phone with larger text", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const scale of [1.1, 1.25, 1.5]) {
    await page.goto("/");
    await enlarge(page, scale);
    expect.soft(await cutTexts(page, ".packs"), `${Math.round(100 * scale)} percent`).toEqual([]);
  }
});

test("every price of the home page stays on one line of a phone with larger text", async ({ page }) => {
  for (const [width, scale] of [
    [360, 1.1],
    [360, 1.25],
    [390, 1.1],
    [390, 1.25],
    [346, 1.3],
    [360, 1.3],
    [370, 1.35],
  ] as const) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await enlarge(page, scale);
    const broken = await page.locator(".packs .amount b").evaluateAll((prices) =>
      prices.flatMap((price) => {
        const range = document.createRange();
        range.selectNodeContents(price);
        const lines = [...range.getClientRects()].filter((line) => line.width > 0);
        const right = Math.max(...lines.map((line) => line.right));
        const room = Math.round(document.documentElement.clientWidth - right);
        const rows = new Set(lines.map((line) => Math.round(line.top))).size;
        return rows > 1 || room < 6 ? [`${price.textContent} on ${rows} lines, ${room}px before the edge`] : [];
      }),
    );
    expect.soft(broken, `${width}px at ${Math.round(100 * scale)} percent`).toEqual([]);
  }
});

for (const [route, part, columns] of [
  ["/", ".pack", ".pack-size, .pack-work"],
  ["/fiyatlar/", ".board", ".col"],
] as const)
  test(`the prices of ${route} stay on one line and leave a gap before the column beside them`, async ({ page }) => {
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [900, 1024, 1280, 1440, 1536, 1680, 1920, 2560]) {
      await page.setViewportSize({ width, height: 900 });
      const close = await page.locator(part).evaluateAll(
        (parts, beside) =>
          parts.flatMap((board) => {
            // The lines of text as they are drawn, because a number can be wider than its box.
            const linesOf = (node: Element) => {
              const range = document.createRange();
              range.selectNodeContents(node);
              return [...range.getClientRects()].filter((line) => line.width > 0);
            };
            return [...board.querySelectorAll<HTMLElement>(".amount b")]
              .filter((price) => price.checkVisibility())
              .flatMap((price) => {
                const own = linesOf(price);
                const [left, right] = [
                  Math.min(...own.map((line) => line.left)),
                  Math.max(...own.map((line) => line.right)),
                ];
                const [top, bottom] = [
                  Math.min(...own.map((line) => line.top)),
                  Math.max(...own.map((line) => line.bottom)),
                ];
                const gaps = [...board.querySelectorAll(beside)]
                  .filter((column) => !column.contains(price))
                  .flatMap(linesOf)
                  .filter((line) => line.left > left && line.top < bottom && line.bottom > top)
                  .map((line) => Math.round(line.left - right));
                const gap = Math.min(...gaps);
                return [
                  ...(new Set(own.map((line) => Math.round(line.top))).size > 1 ? [`${price.textContent} breaks`] : []),
                  ...(gap < 16 ? [`${price.textContent} ends ${gap}px before the next column`] : []),
                ];
              });
          }),
        columns,
      );
      expect.soft(close, `${width}px`).toEqual([]);
    }
  });

test("a mail address that stands alone is large enough for a finger", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/gizlilik/uygulama/");
  const links = await page.locator(".row-text > p > :only-child > a[href^='mailto:']").all();
  expect(links).toHaveLength(2);
  for (const link of links) expect.soft((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
});

test("a full stop stays on the line of the link before it, with larger text too", async ({ page }) => {
  for (const route of ["/gizlilik/uygulama/", "/veri-silme/"])
    for (const scale of [1, 1.25, 1.5, 2]) {
      await page.goto(route);
      await enlarge(page, scale);
      for (const width of [320, 332, 360, 390, 400, 415, 430]) {
        await page.setViewportSize({ width, height: 844 });
        const together = await page.locator("main :is(p, li) a").evaluateAll((links) =>
          links.flatMap((link) => {
            const next = link.nextSibling;
            const at = next?.textContent?.search(/\S/) ?? -1;
            if (!next || !/^[.,;:!?)]/.test(next.textContent?.slice(at) ?? "")) return [];
            const range = document.createRange();
            range.setStart(next, at);
            range.setEnd(next, at + 1);
            const sign = range.getBoundingClientRect();
            range.selectNodeContents(link);
            const line = [...range.getClientRects()].at(-1);
            return [!!line && sign.top < line.bottom && sign.left >= line.right - 1];
          }),
        );
        // Each of the two pages has one such link.
        expect.soft(together, `${route} at ${width}px and ${100 * scale} percent`).toEqual([true]);
      }
    }
});
