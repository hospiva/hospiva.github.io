import { expect, test } from "bun:test";
import { homeFilm } from "../../src/content/film.ts";

const KB = 1024;
const budgets: [pattern: string, limit: number][] = [
  // The drawings of the 32 teeth and the logo of the first customer stand in the page.
  ["**/*.html", 200 * KB],
  ["_astro/*.css", 100 * KB],
  ["_astro/*.woff2", 60 * KB],
  // Crops for small screens. The largest picture a phone may load.
  ["_astro/*-m.*.avif", 130 * KB],
  ["_astro/*.avif", 400 * KB],
];
const filmBudgets: [version: string, limit: number][] = [
  ["mobile.av1", 1500 * KB],
  ["mobile.h264", 2100 * KB],
  ["desktop.av1", 2400 * KB],
  ["desktop.h264", 3600 * KB],
];
const files = (pattern: string) => [...new Bun.Glob(pattern).scanSync("dist")];

for (const [pattern, limit] of budgets) {
  test(`${pattern} stays under ${limit / KB} KB`, () => {
    expect(files(pattern)).not.toEqual([]);
    expect(files(pattern).filter((file) => Bun.file(`dist/${file}`).size > limit)).toEqual([]);
  });
}

test("the scripts stay under 60 KB when compressed", async () => {
  const scripts = await Promise.all(files("_astro/*.js").map((file) => Bun.file(`dist/${file}`).bytes()));
  expect(scripts).not.toEqual([]);
  expect(scripts.reduce((sum, script) => sum + Bun.gzipSync(script).length, 0)).toBeLessThan(60 * KB);
});

for (const [version, limit] of filmBudgets) {
  test(`film ${version} exists and stays under ${limit / KB} KB`, () => {
    const found = files(`_astro/${homeFilm.name}-${version}.*.mp4`);
    expect(found).toHaveLength(1);
    expect(Bun.file(`dist/${found[0]}`).size).toBeLessThanOrEqual(limit);
  });
}

test("every asset of the build is used", async () => {
  const sources = await Promise.all(
    files("**/*.{html,css,js}").map(async (file) => await Bun.file(`dist/${file}`).text()),
  );
  const all = sources.join("\n");
  expect(files("_astro/*").filter((file) => !all.includes(file.replace("_astro/", "")))).toEqual([]);
});
