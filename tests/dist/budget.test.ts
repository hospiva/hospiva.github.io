import { expect, test } from "bun:test";
import { homeFilm } from "../../src/content/film.ts";

const KB = 1024;
const budgets: [pattern: string, limit: number][] = [
  ["**/*.html", 100 * KB],
  ["_astro/*.css", 50 * KB],
  ["_astro/*.js", 20 * KB],
  ["_astro/fonts/*.woff2", 60 * KB],
];
const filmBudgets: [version: string, limit: number][] = [
  ["mobile.av1", 800 * KB],
  ["mobile.h264", 1200 * KB],
  ["desktop.av1", 1800 * KB],
  ["desktop.h264", 3000 * KB],
];

for (const [pattern, limit] of budgets) {
  test(`${pattern} stays under ${limit / KB} KB`, () => {
    const heavy = [...new Bun.Glob(pattern).scanSync("dist")].filter((file) => Bun.file(`dist/${file}`).size > limit);
    expect(heavy).toEqual([]);
  });
}

const film = homeFilm?.footage ? homeFilm.name : null;
const skipped = film === null ? " (skipped: no footage is configured in src/content/film.ts)" : "";
for (const [version, limit] of filmBudgets) {
  test.skipIf(film === null)(`film ${version} exists and stays under ${limit / KB} KB${skipped}`, () => {
    const found = [...new Bun.Glob(`_astro/${film ?? ""}-${version}.*.mp4`).scanSync("dist")];
    expect(found).toHaveLength(1);
    expect(Bun.file(`dist/${found[0]}`).size).toBeLessThanOrEqual(limit);
  });
}

test("the home page has a film exactly when one is configured", async () => {
  expect((await Bun.file("dist/index.html").text()).includes("<video")).toBe(film !== null);
});
