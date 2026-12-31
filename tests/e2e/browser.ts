import { test as plain } from "@playwright/test";

export { expect, type Locator, type Page } from "@playwright/test";

/**
 * Right after several browsers start together, their first pages can stand still for seconds on the CI machine.
 * So the browser of each worker draws one page before the first test.
 */
export const test = plain.extend<object, { drawn: undefined }>({
  drawn: [
    async ({ browser }, use, { project }) => {
      const page = await browser.newPage();
      await page.goto(project.use.baseURL ?? "/");
      await page.evaluate(async () => {
        const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
        await frame();
        await frame();
      });
      await page.close();
      await use(undefined);
    },
    { scope: "worker", auto: true },
  ],
});
