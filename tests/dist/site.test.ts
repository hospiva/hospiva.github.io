import { expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { isPublicOrigin, resolveSiteOrigin } from "../../site-origin.ts";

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
  data: string;
  text: string;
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
    data: "",
    text: "",
  };
  const rewriter = new HTMLRewriter()
    .on("html", {
      element: (element) => {
        if (element.getAttribute("lang") !== "tr") page.problems.push("html lang is not tr");
      },
    })
    .on("[id]", { element: (element) => void page.ids.add(element.getAttribute("id") ?? "") })
    .on("title", { text: (chunk) => void (page.title += chunk.text) })
    .on("body", { text: (chunk) => void (page.text += chunk.text) })
    .on('script[type="application/ld+json"]', { text: (chunk) => void (page.data += chunk.text) })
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
    const isError = page.file === "404.html";
    expect(page.canonical).toBe(isError ? null : `${origin}${publicPath(page.file)}`);
    expect(page.indexable).toBe(!isError && isPublicOrigin(origin));
    expect(page.headings.filter((level) => level === 1)).toHaveLength(1);
    expect(page.headings.filter((level, index) => index > 0 && level > (page.headings[index - 1] ?? 0) + 1)).toEqual(
      [],
    );
  });
}

interface StructuredData {
  "@type": string;
  name?: string;
  url?: string;
  itemListElement?: { name: string; item: string }[];
}

for (const page of pages.filter((one) => one.canonical)) {
  test(`${page.file}: structured data says only what the page shows`, () => {
    const data = JSON.parse(page.data) as StructuredData;
    const home = page.file === "index.html";
    expect(data["@type"]).toBe(home ? "WebSite" : "BreadcrumbList");
    const entries = data.itemListElement ?? [{ name: data.name ?? "", item: data.url ?? "" }];
    expect(entries.at(-1)?.item).toBe(page.canonical ?? "");
    for (const { name, item } of entries) {
      expect(page.text).toContain(name);
      expect(byPath.has(new URL(item).pathname)).toBe(true);
    }
  });
}

test("both places with packages show the same prices and every page links to them", () => {
  const amounts = (file: string): string[] =>
    byPath.get(file)?.text.match(/(?:Yıllık peşin: |KDV dahil )[\d.]+\u00a0TL/g) ?? [];
  const own = amounts("/fiyatlar/");
  expect(own.length).toBeGreaterThan(9);
  expect(amounts("/")).toHaveLength(9);
  expect(amounts("/").filter((amount) => !own.includes(amount))).toEqual([]);
  expect(pages.every((page) => page.references.includes("/fiyatlar/"))).toBe(true);
});

test("the home screen of a phone gets an icon of 180 px without transparent corners", async () => {
  for (const { file } of pages) {
    const icon = /<link rel="apple-touch-icon" href="([^"]+)"/.exec(await Bun.file(`dist/${file}`).text())?.[1];
    const header = new DataView(await Bun.file(`dist${icon}`).slice(0, 26).arrayBuffer());
    expect([header.getUint32(16), header.getUint32(20)], file).toEqual([180, 180]);
    // Colour type 2 and 3 have no alpha channel.
    expect([2, 3], file).toContain(header.getUint8(25));
  }
});

test("the styles of the inner pages come after the styles of every page", async () => {
  for (const { file } of pages) {
    const html = await Bun.file(`dist/${file}`).text();
    const sheets = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((match) => match[1] ?? "");
    expect(sheets).toHaveLength(file === "index.html" ? 1 : 2);
    const first = await Bun.file(`dist${sheets[0]}`).text();
    expect(first.includes("@font-face")).toBe(true);
  }
});

test("prices never leave the page: none in titles, descriptions and structured data", () => {
  for (const { title, description, data } of pages) expect(title + description + data).not.toMatch(/TL|KDV|\d\.\d{3}/);
});

test("the policy allows this site only, and the pages carry nothing it would block", async () => {
  for (const { file } of pages) {
    const html = await Bun.file(`dist/${file}`).text();
    const policy = /http-equiv="content-security-policy" content="([^"]+)"/i.exec(html)?.[1] ?? "";
    expect(policy).toContain("default-src 'none'");
    expect(policy).not.toMatch(/unsafe|https?:|\*/);
    expect(html).not.toMatch(/<style|\sstyle="|\son[a-z]+="/);
    expect([...html.matchAll(/<script(?![^>]*(?:src=|ld\+json))/g)]).toEqual([]);
  }
});

test("titles and descriptions are unique", () => {
  expect(new Set(pages.map((page) => page.title)).size).toBe(pages.length);
  expect(new Set(pages.map((page) => page.description)).size).toBe(pages.length);
});

test("sitemap and robots use the same origin as the pages", async () => {
  const sitemap = await Bun.file("dist/sitemap-0.xml").text();
  const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1] ?? "");
  expect(listed.toSorted()).toEqual(pages.flatMap((page) => page.canonical ?? []).toSorted());
  expect(await Bun.file("dist/robots.txt").text()).toContain(`Sitemap: ${origin}/sitemap-index.xml`);
});
