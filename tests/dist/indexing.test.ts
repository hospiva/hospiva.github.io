import { $ } from "bun";
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";

/** Builds the site for both addresses, because the address alone decides whether search engines may list it. */
for (const [origin, listed] of [
  ["https://hospiva.github.io", false],
  ["https://hospiva.net", true],
] as const) {
  describe(`built for ${origin}`, () => {
    const folder = mkdtempSync(`${tmpdir()}/hospiva-site-`);
    afterAll(() => rmSync(folder, { recursive: true }));

    beforeAll(async () => {
      await $`bun run build --outDir ${folder}`.env({ ...process.env, SITE_ORIGIN: origin }).quiet();
    }, 120_000);

    test(`${listed ? "only the error page carries" : "every page carries"} noindex`, async () => {
      const files = [...new Bun.Glob("**/*.html").scanSync(folder)].toSorted();
      expect(files.length).toBeGreaterThan(6);
      const hidden: string[] = [];
      for (const file of files) {
        const html = await Bun.file(`${folder}/${file}`).text();
        if (html.includes('<meta name="robots" content="noindex">')) hidden.push(file);
        if (file !== "404.html") expect(html).toContain(`<link rel="canonical" href="${origin}/`);
      }
      expect(hidden).toEqual(listed ? ["404.html"] : files);
    });

    test("robots.txt lets crawlers in, otherwise nobody reads the noindex", async () => {
      const robots = await Bun.file(`${folder}/robots.txt`).text();
      expect(robots).toBe(`User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap-index.xml\n`);
    });
  });
}
