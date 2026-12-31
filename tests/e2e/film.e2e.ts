import { expect, type Page, test } from "@playwright/test";
import { fixtureOrigin } from "./routes.ts";

const films = (page: Page) => {
  const found: string[] = [];
  page.on("request", (request) => {
    const file = /clip-(\w+\.\w+)\.[^/]+\.mp4$/.exec(request.url())?.[1];
    if (file) found.push(file);
  });
  return found;
};
const button = (page: Page, name: string) => page.getByRole("button", { name });

test("without footage the poster has one caption, a text version and no buttons", async ({ page }) => {
  await page.goto(`${fixtureOrigin}/film-poster/`);
  await expect(page.locator("video")).toHaveCount(0);
  await expect(page.locator("main button")).toHaveCount(0);
  await expect(page.getByRole("img")).toBeVisible();
  await expect(page.locator("[data-voice]")).toHaveText("Bună seara, pot să vin în martie?");
  await expect(page.locator("[data-voice]")).toHaveAttribute("lang", "ro");
  await expect(page.locator("[data-text]")).toHaveText("İyi akşamlar, martta gelebilir miyim?");
  await page.getByText("Filmin metni").click();
  await expect(page.getByRole("listitem").filter({ hasText: "Bir koltuktaki telefon yanıyor." })).toBeVisible();
});

for (const [size, width, ratio] of [
  ["mobile", 639, 4 / 5],
  ["desktop", 640, 16 / 9],
] as const) {
  test(`the ${size} poster belongs to ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${fixtureOrigin}/film-poster/`);
    const image = page.getByRole("img");
    await image.scrollIntoViewIfNeeded();
    await expect
      .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth / img.naturalHeight))
      .toBeCloseTo(ratio, 1);
  });
}

test.describe("with footage", () => {
  test.skip(({ browserName }) => browserName !== "chromium", "the Linux WebKit build has other codecs than Safari");

  for (const [size, width] of [
    ["mobile", 639],
    ["desktop", 640],
  ] as const) {
    test(`the ${size} film starts muted at ${width}px and can be paused`, async ({ page }) => {
      const loaded = films(page);
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`${fixtureOrigin}/film/`);
      const video = page.locator("video");
      await expect(page.locator("[data-started]")).toBeVisible();
      await expect(video).toHaveJSProperty("paused", false);
      await expect(video).toHaveJSProperty("muted", true);
      expect(new Set(loaded)).toEqual(new Set([`${size}.av1`]));
      await expect(page.locator(`source[data-size=${size}]`)).toHaveCount(2);
      await button(page, "Filmi durdur").click();
      await expect(video).toHaveJSProperty("paused", true);
      await expect(button(page, "Filmi oynat")).toBeVisible();
    });
  }

  test("a turned phone gets the other cut at the same moment", async ({ page }) => {
    const loaded = films(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${fixtureOrigin}/film/`);
    await expect(page.locator("[data-started]")).toBeVisible();
    await button(page, "Filmi durdur").click();
    const video = page.locator("video");
    await video.evaluate((element: HTMLVideoElement) => (element.currentTime = 8));
    await expect(page.locator("[data-text]")).toHaveText("İyi akşamlar, martta gelebilir miyim?");
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(video).toHaveJSProperty("videoWidth", 320);
    await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime)).toBeCloseTo(8, 1);
    await expect(video).toHaveJSProperty("paused", true);
    expect(loaded).toContain("desktop.av1");
  });

  test("the captions follow the film and pause between the sentences", async ({ page }) => {
    await page.goto(`${fixtureOrigin}/film/`);
    await expect(page.locator("[data-started]")).toBeVisible();
    await button(page, "Filmi durdur").click();
    const seek = (time: number) =>
      page.locator("video").evaluate((video: HTMLVideoElement, to) => void (video.currentTime = to), time);
    await seek(3);
    await expect(page.locator("[data-voice]")).toHaveText(/ma radio/);
    await expect(page.locator("[data-voice]")).toHaveAttribute("lang", "fr");
    await expect(page.locator("[data-text]")).toHaveText("Merhaba, röntgenim size ulaştı mı?");
    await seek(12);
    await expect(page.locator("[data-voice]")).toBeHidden();
    await expect(page.locator("[data-text]")).toHaveText("Önce en uzun bekleyen: Sophie, 1 saat 12 dakika.");
    await seek(14.8);
    await expect(page.locator("[data-caption]")).toBeHidden();
  });

  test("only a film with sound has a sound button", async ({ page }) => {
    await page.goto(`${fixtureOrigin}/film/`);
    await button(page, "Sesi aç").click();
    await expect(page.locator("video")).toHaveJSProperty("muted", false);
    await button(page, "Sesi kapat").click();
    await expect(page.locator("video")).toHaveJSProperty("muted", true);
    await page.goto(`${fixtureOrigin}/film-silent/`);
    await expect(page.locator("main button")).toHaveCount(1);
  });

  test("the film stops outside the window and stays stopped when the visitor paused it", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 500 });
    await page.goto(`${fixtureOrigin}/film/`);
    const video = page.locator("video");
    await expect(page.locator("[data-started]")).toBeVisible();
    const away = () => page.evaluate(() => ((document.body.style.paddingTop = "3000px"), scrollTo(0, 0)));
    await away();
    await expect(video).toHaveJSProperty("paused", true);
    await video.scrollIntoViewIfNeeded();
    await expect(video).toHaveJSProperty("paused", false);
    await button(page, "Filmi durdur").click();
    await away();
    await video.scrollIntoViewIfNeeded();
    await expect(video).toBeInViewport({ ratio: 0.3 });
    await expect(video).toHaveJSProperty("paused", true);
  });

  for (const reason of ["reduced motion", "data saver"] as const) {
    test(`${reason} downloads no film until the visitor asks for it`, async ({ page }) => {
      const loaded = films(page);
      if (reason === "reduced motion") await page.emulateMedia({ reducedMotion: "reduce" });
      else
        await page.addInitScript(() => Object.defineProperty(navigator, "connection", { value: { saveData: true } }));
      await page.goto(`${fixtureOrigin}/film/`);
      await expect(button(page, "Filmi oynat")).toBeVisible();
      await expect(page.locator("details")).toHaveJSProperty("open", reason === "reduced motion");
      await page.waitForLoadState("networkidle");
      expect(loaded).toEqual([]);
      await button(page, "Filmi oynat").click();
      await expect(page.locator("video")).toHaveJSProperty("paused", false);
    });
  }

  test("when the browser refuses to start the film, the poster and the button stay", async ({ page }) => {
    await page.addInitScript(() => {
      HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException("refused", "NotAllowedError"));
    });
    await page.goto(`${fixtureOrigin}/film/`);
    await expect(button(page, "Filmi oynat")).toBeVisible();
    await expect(page.locator("[data-started]")).toHaveCount(0);
  });
});
