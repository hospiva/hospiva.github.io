import { expect, type Page, test } from "@playwright/test";

const open = (page: Page) => page.getByRole("button", { name: "Menü" });
const close = (page: Page) => page.getByRole("button", { name: "Kapat" });
const menu = (page: Page) => page.getByRole("navigation", { name: "Ana menü" });

test.describe("menu on small screens", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 600 });
    await page.goto("/nasil-calisir/");
  });

  test("opens over an inert page that does not scroll", async ({ page }) => {
    await expect(menu(page)).toBeHidden();
    await expect(open(page)).toHaveAttribute("aria-expanded", "false");
    await open(page).click();
    await expect(menu(page)).toBeVisible();
    await expect(close(page)).toHaveAttribute("aria-expanded", "true");
    await expect(close(page)).toHaveAttribute("aria-controls", "menu");
    for (const part of ["main", "footer", ".skip"]) await expect(page.locator(part)).toHaveJSProperty("inert", true);
    await page.mouse.move(200, 500);
    await page.mouse.wheel(0, 400);
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    expect(await page.evaluate(() => scrollY)).toBe(0);
  });

  test("Escape closes it and returns the focus to the button", async ({ page }) => {
    await open(page).click();
    await menu(page).getByRole("link").first().focus();
    await page.keyboard.press("Escape");
    await expect(menu(page)).toBeHidden();
    await expect(open(page)).toBeFocused();
    await expect(page.locator("main")).toHaveJSProperty("inert", false);
  });

  test("the button and a wide window close it", async ({ page }) => {
    await open(page).click();
    await close(page).click();
    await expect(menu(page)).toBeHidden();
    await open(page).click();
    await page.setViewportSize({ width: 1200, height: 600 });
    await expect(page.locator("main")).toHaveJSProperty("inert", false);
    await expect(menu(page)).toBeVisible();
    await expect(page.locator("header .menu-btn")).toBeHidden();
  });

  test("a link in it leads to the page, and the way back finds it closed", async ({ page }) => {
    await open(page).click();
    await menu(page).getByRole("link", { name: "Hasta verisi" }).click();
    await expect(page).toHaveURL(/\/hasta-verisi\/$/);
    await expect(menu(page)).toBeHidden();
    await page.goBack();
    await expect(menu(page)).toBeHidden();
    await expect(page.locator("main")).toHaveJSProperty("inert", false);
  });
});

test("the current page is marked", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto("/demo/");
  await expect(menu(page).locator("[aria-current=page]")).toHaveText("Demo");
});
