import { expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { resolveSiteOrigin } from "../../site-origin.ts";

const origin = resolveSiteOrigin(process.env["SITE_ORIGIN"]);

interface Page {
  file: string;
  ids: Set<string>;
  references: string[];
  headings: number[];
  problems: string[];
  canonical: string | null;
  indexable: boolean;
  title: string;
  description: string;
}

async function read(file: string): Promise<Page> {
  const page: Page = {
    file,
    ids: new Set(),
    references: [],
    headings: [],
    problems: [],
    canonical: null,
    indexable: true,
    title: "",
    description: "",
  };
  const rewriter = new HTMLRewriter()
    .on("html", {
      element: (element) => {
        if (element.getAttribute("lang") !== "tr") page.problems.push("html lang is not tr");
      },
    })
    .on("[id]", { element: (element) => void page.ids.add(element.getAttribute("id") ?? "") })
    .on("title", { text: (chunk) => void (page.title += chunk.text) })
    .on('meta[name="description"]', {
      element: (element) => void (page.description = element.getAttribute("content") ?? ""),
    })
    .on('meta[name="robots"]', { element: () => void (page.indexable = false) })
    .on('link[rel="canonical"]', { element: (element) => void (page.canonical = element.getAttribute("href")) })
    .on('meta[property="og:url"], meta[property="og:image"]', {
      element: (element) => void page.references.push(element.getAttribute("content") ?? ""),
    })
    .on("h1, h2, h3, h4, h5, h6", { element: (element) => void page.headings.push(Number(element.tagName.slice(1))) })
    .on("img", {
      element: (element) => {
        if (element.getAttribute("alt") === null) page.problems.push(`img without alt: ${element.getAttribute("src")}`);
        if (!element.getAttribute("width") || !element.getAttribute("height")) page.problems.push("img without size");
      },
    })
    .on("[href], [src], [srcset], [poster]", {
      element: (element) => {
        for (const name of ["href", "src", "poster"]) {
          const value = element.getAttribute(name);
          if (value !== null) page.references.push(value);
        }
        for (const part of element.getAttribute("srcset")?.split(",") ?? [])
          page.references.push(part.trim().split(/\s+/)[0] ?? "");
      },
    })
    .on("script[src], iframe, form", {
      element: (element) => {
        if (element.tagName !== "script") page.problems.push(`unexpected <${element.tagName}>`);
      },
    });
  await rewriter.transform(new Response(Bun.file(`dist/${file}`))).text();
  return page;
}

const files = [...new Bun.Glob("**/*.html").scanSync("dist")].toSorted();
const pages = await Promise.all(files.map(read));
const publicPath = (file: string) => `/${file.replace(/index\.html$/, "")}`;
const byPath = new Map(pages.map((page) => [publicPath(page.file), page]));

test("the build has pages", () => {
  expect(files).toContain("index.html");
  expect(files).toContain("404.html");
});

for (const page of pages) {
  test(`${page.file}: links, assets and anchors exist and stay on this site`, () => {
    const broken: string[] = [];
    for (const reference of page.references) {
      const url = new URL(reference, `${origin}${publicPath(page.file)}`);
      if (["mailto:", "tel:", "data:"].includes(url.protocol)) continue;
      if (url.origin !== origin) {
        if (url.hostname !== "wa.me") broken.push(`foreign origin: ${reference}`);
        continue;
      }
      const target = byPath.get(url.pathname);
      if (
        target ? url.hash && !target.ids.has(url.hash.slice(1)) : !existsSync(`dist${decodeURIComponent(url.pathname)}`)
      )
        broken.push(reference);
    }
    expect(broken).toEqual([]);
  });

  test(`${page.file}: head, headings and images are complete`, () => {
    expect(page.problems).toEqual([]);
    expect(page.title.length).toBeGreaterThan(0);
    expect(page.description.length).toBeGreaterThan(0);
    expect(page.canonical).toBe(page.indexable ? `${origin}${publicPath(page.file)}` : null);
    expect(page.headings.filter((level) => level === 1)).toHaveLength(1);
    expect(page.headings.filter((level, index) => index > 0 && level > (page.headings[index - 1] ?? 0) + 1)).toEqual(
      [],
    );
  });
}

test("sitemap and robots use the same origin as the pages", async () => {
  const sitemap = await Bun.file("dist/sitemap-0.xml").text();
  const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1] ?? "");
  expect(listed.toSorted()).toEqual(
    pages
      .filter((page) => page.indexable)
      .map((page) => page.canonical ?? "")
      .toSorted(),
  );
  expect(await Bun.file("dist/robots.txt").text()).toContain(`Sitemap: ${origin}/sitemap-index.xml`);
});
