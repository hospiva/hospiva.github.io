# Adds a record of the film clock and the caption to the caption test. The record reads after the listeners of the site.
import os

p = "tests/e2e/film.e2e.ts"
s = open(p).read()
a = '''  test("the captions follow the film and leave between the sentences", async ({ page }) => {
'''
assert s.count(a) == 1
s = s.replace(a, a + '''    await page.addInitScript(() => {
      addEventListener("DOMContentLoaded", () => {
        const video = document.querySelector<HTMLVideoElement>("#film video");
        const caption = document.querySelector<HTMLElement>("#film .film-cap");
        if (!video || !caption) return;
        const rows: unknown[] = [];
        (window as Window & { rows?: unknown[] }).rows = rows;
        const words = () => `${caption.hidden ? "hidden " : ""}${caption.querySelector("[data-plate]")?.textContent?.slice(0, 22)}`;
        const now = () => Math.round(performance.now());
        // The clock is not read at these events, because a read could keep an old time.
        for (const type of ["play", "pause", "waiting", "seeking", "timeupdate", "canplay", "ended"])
          video.addEventListener(type, () => { if (type !== "timeupdate" || video.paused) rows.push([now(), type]); });
        for (const type of ["playing", "seeked"])
          video.addEventListener(type, () => rows.push([now(), type, video.currentTime, video.seeking, video.readyState, words()]));
        new MutationObserver(() => rows.push([now(), "caption", video.currentTime, video.seeking, video.readyState, words()]))
          .observe(caption, { attributes: true, attributeFilter: ["hidden"], childList: true, subtree: true });
      });
    });
''', 1)
# The film stands still for a moment before the first seek.
if os.environ.get("SETTLE"):
  b = a[:-1] + s.split(a)[1].split("await seek(page, 6);")[0]
  s = s.replace(b.split("\n", 1)[1] + "await seek(page, 6);", b.split("\n", 1)[1] + f"await page.waitForTimeout({os.environ['SETTLE']});\n    await seek(page, 6);", 1)
  assert "waitForTimeout(" + os.environ["SETTLE"] in s
s += '''
test.afterEach(async ({ page }, info) => {
  if (!info.title.startsWith("the captions follow")) return;
  const read = () =>
    page.evaluate(() => {
      const video = document.querySelector<HTMLVideoElement>("#film video");
      return [Math.round(performance.now()), "now", video?.currentTime, video?.seeking, video?.readyState, video?.paused, document.querySelector("#film [data-plate]")?.textContent?.slice(0, 22)];
    });
  const first = await read();
  const rows = await page.evaluate(() => (window as Window & { rows?: unknown[] }).rows);
  await page.waitForTimeout(500);
  console.log(`CAPLOG ${JSON.stringify({ project: info.project.name, status: info.status, rows, first, second: await read() })}`);
});
'''
open(p, "w").write(s)
