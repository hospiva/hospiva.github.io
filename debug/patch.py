# keeps what the word measure saw, and the times of the lines of the offer
import re,sys
p="tests/e2e/pixels.ts"; s=open(p).read()
s='import { mkdirSync, writeFileSync } from "node:fs";\n'+s
s=s.replace("  const painted = async (color: string) => {","  const kept: Record<string, Buffer> = {};\n  const painted = async (color: string) => {")
s=s.replace("    return luminances(page, await page.screenshot({ clip: { x, y, width, height } }));","    const shot = await page.screenshot({ clip: { x, y, width, height } });\n    kept[color] = shot;\n    return luminances(page, shot);")
s=s.replace("  return faint;\n","""  const state = await page.evaluate(() => ({ url: location.pathname, size: `${innerWidth}x${innerHeight}`, scroll: scrollY, fonts: [...document.fonts].map((f) => f.status).join(), images: [...document.images].filter((i) => i.getBoundingClientRect().top < innerHeight && i.checkVisibility()).map((i) => { const r = i.getBoundingClientRect(); return [i.currentSrc.split("/").at(-1), i.complete, i.naturalWidth, r.x, r.y, r.width, r.height].join(" "); }) }));
  const lines: string[] = []; let last = -99; for (const w of words) { if (Math.abs(w.top - last) > 8) { lines.push(`@${w.left.toFixed(1)},${w.top.toFixed(1)}`); last = w.top; } lines.push(w.word + (w.word === "kaç" ? `[${w.left.toFixed(1)}-${w.right.toFixed(1)}]` : "")); }
  console.log(`MEASURE ${JSON.stringify(faint)} ${JSON.stringify(state)} ${lines.join(" ")}`);
  const dir = "debug-out"; const key = `${state.size}-${least}-${Object.keys(faint).length ? "faint" : "fine"}`;
  mkdirSync(dir, { recursive: true });
  const stamp = Object.keys(faint).length ? `-${Date.now()}-${process.pid}` : "";
  for (const [color, shot] of Object.entries(kept)) writeFileSync(`${dir}/${key}${stamp}-${color}.png`, shot);
  writeFileSync(`${dir}/${key}${stamp}-page.png`, await page.screenshot());
  return faint;
""")
open(p,"w").write(s)
p="tests/e2e/keyboard.e2e.ts"; s=open(p).read()
a=s.index('test("while the offer writes itself a tap'); b=s.index("/** The offer of the home page while")
t=s[a:b]
t=t.replace('''  const box = await offer.locator("[data-remove]").first().boundingBox();
  if (!box) throw new Error("no line");''','''  const before = await page.evaluate(() => performance.now());
  const box = await offer.locator("[data-remove]").first().boundingBox();
  const after = await page.evaluate(() => [performance.now(), ...(window as Window & { drawn?: number[] }).drawn!]);
  console.log(`BOX ${box ? "found" : "NULL"} asked ${before.toFixed(0)} back ${after[0]!.toFixed(0)} drawn ${after.slice(1).map((t) => t.toFixed(0)).join(" ")}`);
  if (!box) throw new Error("no line");''')
t=t.replace('  await page.goto("/");','''  await page.addInitScript(() => {
    const log = ((window as Window & { drawn?: number[] }).drawn = [] as number[]);
    addEventListener("DOMContentLoaded", () => new MutationObserver(() => log.push(performance.now())).observe(document.querySelector("#teklif [data-lines]")!, { childList: true }));
  });
  await page.goto("/");''')
if "keep-old" not in sys.argv: pass
open(p,"w").write(s[:a]+t+s[b:])
