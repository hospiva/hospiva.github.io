import process from "node:process";
import { expect, type Page, test } from "./browser.ts";

const filmRequests = (page: Page) => {
  const found: string[] = [];
  page.on("request", (request) => {
    const file = /home-(\w+\.\w+)\.[^/]+\.mp4$/.exec(request.url())?.[1];
    if (file) found.push(file);
  });
  return found;
};
const film = (page: Page) => page.locator("#film");
const video = (page: Page) => film(page).locator("video");
/**
 * The file that this browser takes: the first one of a type that it says it can play. The engine does not tell it,
 * because WebKit leaves the decision about AV1 to the system below it.
 */
const firstChoice = (page: Page, size: string) =>
  video(page).evaluate((element: HTMLVideoElement, wanted) => {
    const sources = [...element.querySelectorAll<HTMLSourceElement>(`source[data-size=${wanted}]`)];
    const file = sources.find(({ type }) => element.canPlayType(type) !== "")?.dataset["src"] ?? "";
    return /home-(\w+\.\w+)\./.exec(file)?.[1];
  }, size);
const button = (page: Page, name: string) => film(page).getByRole("button", { name, exact: true });
const caption = (page: Page) => film(page).locator(".film-cap");
const show = (page: Page) =>
  film(page)
    .locator(".film-frame")
    .evaluate((frame) => frame.scrollIntoView({ block: "center", behavior: "instant" }));
/**
 * WebKit on Linux can lose a seek that follows a pause at once: "seeked" arrives, but the clock stays where it was.
 * Only there the film is asked again, and a clock that never arrives fails the test with the times it showed.
 */
const seek = async (page: Page, time: number) => {
  const tries = process.platform === "linux" && page.context().browser()?.browserType().name() === "webkit" ? 3 : 1;
  const clocks = await video(page).evaluate(
    async (element: HTMLVideoElement, [to, turns]) => {
      const shown: number[] = [];
      for (let turn = 0; turn < turns; turn++) {
        const done = new Promise((resolve) => element.addEventListener("seeked", resolve, { once: true }));
        element.currentTime = to;
        await done;
        shown.push(element.currentTime);
        if (Math.abs(element.currentTime - to) < 0.05) break;
      }
      return shown;
    },
    [time, tries] as const,
  );
  expect(clocks.at(-1), `a seek to ${time}, the clock showed ${clocks.join(", ")}`).toBeCloseTo(time, 1);
};

test("the poster keeps its line, and the text of the film stands below it", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(caption(page).locator("[data-voice]")).toHaveText("Bonsoir Sophie, je vous écoute.");
  await expect(caption(page).locator("[data-voice]")).toHaveAttribute("lang", "fr");
  await expect(caption(page).locator("[data-plate]")).toHaveText("İyi akşamlar Sophie, sizi dinliyorum.");
  await film(page).getByText("Filmin metni").click();
  await expect(film(page).getByRole("listitem")).toHaveCount(5);
  await expect(film(page).getByText("Filmdeki kişiler kurgudur.")).toBeVisible();
});

for (const [size, width, ratio] of [
  ["mobile", 639, 4 / 5],
  ["desktop", 640, 16 / 9],
] as const) {
  test(`the ${size} cut belongs to ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const frame = await film(page).locator(".film-frame").boundingBox();
    expect((frame?.width ?? 0) / (frame?.height ?? 1)).toBeCloseTo(ratio, 1);
    await expect(film(page).locator(`source[data-size=${size}]`)).toHaveCount(2);
  });
}

test("the film can run inside the page and without sound", async ({ page }) => {
  await page.goto("/");
  await expect(video(page)).toHaveJSProperty("playsInline", true);
  await expect(video(page)).toHaveJSProperty("muted", true);
  // The attributes count too: a phone reads them before the script runs.
  await expect(video(page)).toHaveAttribute("playsinline");
  await expect(video(page)).toHaveAttribute("muted");
});

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`an untouched page does not keep loading the film, motion ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.addInitScript(() => {
      const counter = window as Window & { starts?: number };
      counter.starts = 0;
      document.addEventListener("loadstart", () => (counter.starts = (counter.starts ?? 0) + 1), { capture: true });
    });
    await page.goto("/");
    await page.waitForTimeout(2000);
    expect(await page.evaluate(() => (window as Window & { starts?: number }).starts)).toBeLessThan(5);
  });
}

test.describe("with footage", () => {
  test("a film that does not load offers to play again", async ({ page }) => {
    await page.route("**/*.mp4", (route) => route.abort());
    await page.goto("/");
    const failed = page.waitForEvent("requestfailed", (request) => request.url().includes("h264"));
    await show(page);
    await failed;
    await expect(button(page, "Durdur")).toHaveCount(0);
    await expect(film(page)).not.toHaveClass(/live/);
    await page.unroute("**/*.mp4");
    await button(page, "Oynat").click();
    await expect(film(page)).toHaveClass(/live/);
  });

  for (const [size, width] of [
    ["mobile", 390],
    ["desktop", 1440],
  ] as const) {
    test(`the ${size} film starts muted at ${width}px and can be paused`, async ({ page }) => {
      const loaded = filmRequests(page);
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      expect(loaded).toEqual([]);
      const file = await firstChoice(page, size);
      await show(page);
      await expect(film(page)).toHaveClass(/live/);
      await expect(video(page)).toHaveJSProperty("paused", false);
      await expect(video(page)).toHaveJSProperty("muted", true);
      expect(new Set(loaded)).toEqual(new Set([file]));
      await button(page, "Durdur").click();
      await expect(video(page)).toHaveJSProperty("paused", true);
      await button(page, "Sesi aç").click();
      await expect(video(page)).toHaveJSProperty("muted", false);
      await button(page, "Sesi kapat").click();
      await expect(video(page)).toHaveJSProperty("muted", true);
    });
  }

  test("the captions follow the film and leave between the sentences", async ({ page }) => {
    await page.goto("/");
    await show(page);
    await expect(film(page)).toHaveClass(/live/);
    await button(page, "Durdur").click();
    await seek(page, 6);
    await expect(caption(page).locator("[data-voice]")).toHaveAttribute("lang", "ro");
    await expect(caption(page).locator("[data-plate]")).toHaveText("İyi akşamlar, martta gelebilir miyim?");
    await seek(page, 9);
    await expect(caption(page).locator("[data-voice]")).toBeHidden();
    await expect(caption(page).locator("[data-plate]")).toHaveText("Önce en uzun bekleyen: Sophie, 1 saat 12 dakika.");
    await seek(page, 12.5);
    await expect(caption(page)).toBeHidden();
  });

  test("the closing line covers the picture at 18 seconds, long before the file ends", async ({ page }) => {
    await page.goto("/");
    await show(page);
    await expect(film(page)).toHaveClass(/live/);
    await button(page, "Durdur").click();
    await seek(page, 17.9);
    await expect.poll(() => video(page).evaluate((element: HTMLVideoElement) => element.seeking)).toBe(false);
    await expect(film(page)).not.toHaveClass(/ended/);
    await seek(page, 18.4);
    await expect(film(page)).toHaveClass(/ended/);
    await expect(film(page).getByText("Bekleyen hastayı görün.")).toBeVisible();
    await expect(video(page)).toHaveJSProperty("ended", false);
    await button(page, "Baştan oynat").click();
    await expect(film(page)).not.toHaveClass(/ended/);
    await expect(video(page)).toHaveJSProperty("paused", false);
  });

  test("a turned phone gets the other cut at the same moment", async ({ page }) => {
    const loaded = filmRequests(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const file = await firstChoice(page, "desktop");
    await show(page);
    await expect(film(page)).toHaveClass(/live/);
    await button(page, "Durdur").click();
    await seek(page, 6);
    await page.setViewportSize({ width: 844, height: 390 });
    await expect.poll(() => loaded).toContain(file);
    await expect.poll(() => video(page).evaluate((element: HTMLVideoElement) => element.currentTime)).toBeCloseTo(6, 1);
    await expect(video(page)).toHaveJSProperty("paused", true);
  });

  test("a film off the screen leaves the page at rest", async ({ page }) => {
    await page.addInitScript(() => {
      const counter = window as Window & { asked?: number };
      const ask = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (callback) => {
        counter.asked = (counter.asked ?? 0) + 1;
        return ask(callback);
      };
    });
    await page.goto("/");
    await show(page);
    await expect(film(page)).toHaveClass(/live/);
    await page.locator("footer").evaluate((node) => node.scrollIntoView({ behavior: "instant" }));
    await expect(video(page)).toHaveJSProperty("paused", true);
    await page.waitForTimeout(500);
    const frames = () => page.evaluate(() => (window as Window & { asked?: number }).asked);
    const before = await frames();
    await page.waitForTimeout(1000);
    expect(await frames()).toBe(before);
  });

  test("the film asks for one frame at a time, however often it starts again", async ({ page }) => {
    await page.addInitScript(() => {
      const counter = window as Window & { most?: number };
      const ask = window.requestAnimationFrame.bind(window);
      const stop = window.cancelAnimationFrame.bind(window);
      const waiting = new Set<number>();
      counter.most = 0;
      window.requestAnimationFrame = (callback) => {
        const id = ask((time) => {
          waiting.delete(id);
          callback(time);
        });
        waiting.add(id);
        counter.most = Math.max(counter.most ?? 0, waiting.size);
        return id;
      };
      window.cancelAnimationFrame = (id) => {
        waiting.delete(id);
        stop(id);
      };
    });
    await page.goto("/");
    await show(page);
    await expect(film(page)).toHaveClass(/live/);
    const most = await video(page).evaluate(async (element: HTMLVideoElement) => {
      const counter = window as Window & { most?: number };
      await new Promise((resolve) => setTimeout(resolve, 300));
      counter.most = 0;
      for (let turn = 0; turn < 10; turn++) {
        element.pause();
        await element.play();
      }
      await new Promise((resolve) => setTimeout(resolve, 300));
      return counter.most;
    });
    expect(most).toBe(1);
  });

  test("the film stops off the screen and stays stopped when the visitor paused it", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await show(page);
    await expect(video(page)).toHaveJSProperty("paused", false);
    const away = () => page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await away();
    await expect(video(page)).toHaveJSProperty("paused", true);
    await show(page);
    await expect(video(page)).toHaveJSProperty("paused", false);
    await button(page, "Durdur").click();
    await away();
    await show(page);
    await expect(film(page).locator(".film-frame")).toBeInViewport({ ratio: 0.5 });
    await expect(video(page)).toHaveJSProperty("paused", true);
  });

  for (const reason of ["reduced motion", "data saver"] as const) {
    test(`${reason} downloads no film until the visitor asks for it`, async ({ page }) => {
      const loaded = filmRequests(page);
      if (reason === "reduced motion") await page.emulateMedia({ reducedMotion: "reduce" });
      else
        await page.addInitScript(() => Object.defineProperty(navigator, "connection", { value: { saveData: true } }));
      await page.goto("/");
      await show(page);
      await expect(button(page, "Oynat")).toBeVisible();
      await page.waitForLoadState("networkidle");
      expect(loaded).toEqual([]);
      await button(page, "Oynat").click();
      await expect(video(page)).toHaveJSProperty("paused", false);
      await expect.poll(() => loaded).not.toEqual([]);
    });
  }

  test("when the browser refuses to start the film, the poster and the button stay", async ({ page }) => {
    await page.addInitScript(() => {
      HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException("refused", "NotAllowedError"));
    });
    await page.goto("/");
    await show(page);
    await expect(button(page, "Oynat")).toBeVisible();
    await expect(film(page)).not.toHaveClass(/live/);
  });
});
