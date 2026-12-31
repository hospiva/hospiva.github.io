import { expect, test } from "@playwright/test";
import { homeFilm } from "../../src/content/film.ts";

const film = (size: string) => new RegExp(`/${homeFilm}-${size}\\.av1\\.[^/]+\\.mp4$`);

// Playwright prints titles but not skip reasons, so the reason is part of the title.
const missing = "no film is configured in src/content/film.ts";

test.describe(homeFilm === null ? `film (skipped: ${missing})` : "film", () => {
  test.beforeEach(({ browserName }) => {
    test.skip(homeFilm === null, missing);
    test.skip(browserName !== "chromium", "video codecs in the Linux WebKit build are not those of Safari");
  });

  for (const [size, width] of [
    ["mobile", 390],
    ["desktop", 1440],
  ] as const) {
    test(`the ${size} film starts muted and can be paused`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      const loaded = page.waitForRequest(film(size));
      await page.goto("/");
      await loaded;
      const video = page.locator("video");
      await expect(video).toHaveJSProperty("paused", false);
      await expect(video).toHaveJSProperty("muted", true);
      await page.getByRole("button", { name: "Filmi durdur" }).click();
      await expect(video).toHaveJSProperty("paused", true);
      await expect(page.getByRole("button", { name: "Filmi oynat" })).toBeVisible();
    });
  }

  test("reduced motion downloads no film until the visitor asks for it", async ({ page }) => {
    const films: string[] = [];
    page.on("request", (request) => {
      if (request.url().endsWith(".mp4")) films.push(request.url());
    });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const button = page.getByRole("button", { name: "Filmi oynat" });
    await expect(button).toBeVisible();
    await page.waitForLoadState("networkidle");
    expect(films).toEqual([]);
    await button.click();
    await expect(page.locator("video")).toHaveJSProperty("paused", false);
  });
});
