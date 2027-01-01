import { writeFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { expect, test } from "../tests/e2e/browser.ts";

const variant = process.env["VARIANT"] ?? "page";
const direct = variant === "page-direct";
const bare = variant.startsWith("bare") || direct;

test("film sequence", async ({ page }, info) => {
  const t0 = Date.now();
  const log: string[] = [];
  const note = (text: string) => void log.push(`${String(Date.now() - t0).padStart(6)} ${text}`);
  page.on("console", (message) => note(`page    ${message.text()}`));
  const keep = () => writeFileSync(info.outputPath("log.txt"), log.join("\n"));
  page.on("crash", () => {
    note("CRASH");
    keep();
    console.log(`CRASH in run ${info.repeatEachIndex}\n${log.slice(-60).join("\n")}`);
  });

  await page.addInitScript((one) => {
    const say = (text: string) => console.log(`${Math.round(performance.now())} ${text}`);
    let beats = 0;
    let frames = 0;
    setInterval(() => {
      if (++beats % 5 === 0) say(`beat ${beats} frames ${frames}`);
    }, 100);
    const ask = window.requestAnimationFrame.bind(window);
    const count = () => {
      frames++;
      ask(count);
    };
    ask(count);
    if (one) {
      const waiting = new Set<FrameRequestCallback>();
      window.requestAnimationFrame = (callback) => {
        if (waiting.has(callback)) return 0;
        waiting.add(callback);
        return ask((time) => {
          waiting.delete(callback);
          callback(time);
        });
      };
    }
    for (const type of ["loadstart", "loadedmetadata", "canplay", "play", "playing", "pause", "waiting", "stalled", "suspend", "seeking", "seeked", "emptied", "error", "ended"])
      document.addEventListener(type, ({ target }) => {
        if (target instanceof HTMLVideoElement) say(`video ${type} at ${target.currentTime.toFixed(3)} ready ${target.readyState}`);
      }, true);
    for (const name of ["play", "pause"] as const) {
      const real = HTMLMediaElement.prototype[name] as () => Promise<void>;
      HTMLMediaElement.prototype[name] = function (this: HTMLMediaElement) {
        say(`call ${name}`);
        const back = real.call(this);
        say(`back from ${name}`);
        return back;
      } as never;
    }
  }, variant === "one");

  let hung = false;
  const step = async <T,>(name: string, run: () => Promise<T>): Promise<T> => {
    note(`START   ${name}`);
    const work = run();
    work.catch(() => {});
    const late = Symbol("late");
    const first = await Promise.race([work, new Promise((done) => setTimeout(() => done(late), 8000))]);
    if (first === late && !hung) {
      hung = true;
      note(`HANG    ${name}`);
      const second = await Promise.race([work, new Promise((done) => setTimeout(() => done(late), 3_000))]);
      note(second === late ? "still hung after 3 more seconds" : "came back by itself");
      writeFileSync(info.outputPath("log.txt"), log.join("\n"));
      console.log(`HANG in run ${info.repeatEachIndex}, ${name}\n${log.slice(-60).join("\n")}`);
      throw new Error(`hung in ${name}`);
    }
    const value = await work;
    note(`end     ${name}`);
    return value;
  };

  const paused = (page: Page, value: boolean) => expect(page.locator("video").first()).toHaveJSProperty("paused", value, { timeout: 60_000 });
  await page.setViewportSize({ width: 1440, height: 900 });
  await step("open", () => page.goto(bare && !direct ? "/bare.html" : "/"));
  // Gaps in milliseconds between the calls, another set in every run.
  const gap = (turn: number) => (variant === "bare-busy" ? ((info.repeatEachIndex + 1) * [37, 89, 53][turn]!) % 400 : 0);
  if (bare) {
    const call = (name: "play" | "pause") => page.evaluate((name) => void document.querySelector("video")?.[name]()?.catch(() => {}), name);
    await step("play 1", () => page.evaluate(() => {
      const video = document.querySelector("video");
      if (!video) return;
      const fitting = [...video.querySelectorAll<HTMLSourceElement>("source[data-size=desktop]")];
      if (fitting.length > 0) {
        for (const source of fitting) source.src = source.dataset["src"] ?? "";
        video.replaceChildren(...fitting);
        video.scrollIntoView({ block: "center", behavior: "instant" });
      }
      video.preload = "auto";
      video.load();
      void video.play().catch(() => {});
    }));
    await step("plays 1", () => paused(page, false));
    await step(`gap ${gap(0)}`, () => page.waitForTimeout(gap(0)));
    const scroll = (top: number) => page.evaluate((top) => scrollTo({ top, behavior: "instant" }), top);
    if (variant === "bare-scroll") await step("away", () => scroll(5000));
    await step("pause 1", () => call("pause"));
    await step("stands 1", () => paused(page, true));
    await step(`gap ${gap(1)}`, () => page.waitForTimeout(gap(1)));
    if (variant === "bare-scroll") await step("back", () => scroll(0));
    await step("play 2", () => call("play"));
    await step("plays 2", () => paused(page, false));
    await step(`gap ${gap(2)}`, () => page.waitForTimeout(gap(2)));
    await step("click", () => (direct ? call("pause") : page.getByRole("button").click()));
    await step("stands 2", () => paused(page, true));
    if (variant === "bare-scroll") {
      await step("away again", () => scroll(5000));
      await step("back again", () => scroll(0));
      await page.waitForTimeout(300);
      await step("stands 3", () => paused(page, true));
    }
  } else {
    const show = () => page.locator("#film .film-frame").evaluate((frame) => frame.scrollIntoView({ block: "center", behavior: "instant" }));
    const away = () => page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await step("show 1", show);
    await step("plays 1", () => paused(page, false));
    // live1 waits until the film really runs before it goes away, live2 also before the click.
    // Five steps forward of the film clock, counted from now on.
    const runs = () => page.evaluate(() => new Promise<void>((done) => {
      const video = document.querySelector("video");
      let last = video?.currentTime ?? 0;
      let steps = 0;
      const look = () => {
        const now = video?.currentTime ?? 0;
        steps = now > last ? steps + 1 : now < last ? 0 : steps;
        last = now;
        if (steps >= 5 && video?.paused === false) done();
        else setTimeout(look, 30);
      };
      look();
    }));
    if (variant.startsWith("live")) await step("runs 1", runs);
    await step("away 1", away);
    await step("stands 1", () => paused(page, true));
    await step("show 2", show);
    await step("plays 2", () => paused(page, false));
    if (variant.startsWith("live3")) await step("runs 2", runs);
    await step("click", () => page.locator("#film").getByRole("button", { name: "Durdur", exact: true }).click({ timeout: 60_000 }));
    await step("away 2", away);
    await step("show 3", show);
    await step("stands 2", () => paused(page, true));
  }
  writeFileSync(info.outputPath("log.txt"), log.join("\n"));
  if (info.repeatEachIndex < 1) console.log(log.join("\n"));
});
