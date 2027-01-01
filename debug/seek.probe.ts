import { expect, test } from "../tests/e2e/browser.ts";

const [least, most] = (process.env["GAP"] ?? "0-60").split("-").map(Number) as [number, number];

const address = process.env["VARIANT"] === "page-direct" ? "/" : "/bare.html";
const loop = process.env["LOOP"] === "1";

// A page with only the video: play, pause, and a seek some milliseconds later.
test("a seek after a pause arrives", async ({ page }, info) => {
  const spread = (turn: number, from: number, to: number) => from + (((info.repeatEachIndex + 1) * turn) % (to - from + 1));
  const run = spread(137, 30, 600);
  const gap = spread(23, least, most);
  await page.goto(address);
  const found = await page.evaluate(
    async ({ run, gap, loop }) => {
      const video = document.querySelector("video");
      if (!video) throw new Error("no video");
      const pause = (time: number) => new Promise((done) => setTimeout(done, time));
      const event = (type: string) => new Promise((done) => video.addEventListener(type, done, { once: true }));
      const fitting = [...video.querySelectorAll<HTMLSourceElement>("source[data-size=desktop]")];
      if (fitting.length > 0) {
        for (const source of fitting) source.src = source.dataset["src"] ?? "";
        video.replaceChildren(...fitting);
        video.scrollIntoView({ block: "center", behavior: "instant" });
        video.addEventListener("playing", () => video.closest(".film")?.classList.add("live"));
      }
      // Reads the clock in every frame while the film runs, as a page with captions does.
      const follow = () => {
        video.style.opacity = String(1 - (video.currentTime % 0.01));
        if (!video.paused) requestAnimationFrame(follow);
      };
      if (loop) {
        video.addEventListener("playing", () => requestAnimationFrame(follow));
        video.addEventListener("seeked", follow);
      }
      video.preload = "auto";
      video.load();
      const playing = event("playing");
      await video.play();
      await playing;
      await pause(run);
      video.pause();
      if (gap > 0) await pause(gap);
      const before = video.currentTime;
      const seeked = event("seeked");
      video.currentTime = 6;
      await seeked;
      const at = video.currentTime;
      await pause(1000);
      const after = video.currentTime;
      // Does the same request arrive when it is made once more?
      const again = event("seeked");
      video.currentTime = 6;
      await again;
      return { run, gap, before, at, after, again: video.currentTime, seeking: video.seeking, ready: video.readyState };
    },
    { run, gap, loop },
  );
  console.log(`SEEKLOG ${JSON.stringify(found)}`);
  expect(found.after).toBeCloseTo(6, 1);
});
