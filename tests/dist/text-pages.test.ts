import { expect, test } from "bun:test";
import { resolveSiteOrigin } from "../../site-origin.ts";

const origin = resolveSiteOrigin(process.env["SITE_ORIGIN"]);
const policy = "/gizlilik/uygulama/";
const deletion = "/veri-silme/";
const expected = [
  {
    path: policy,
    title: "Hospiva uygulaması gizlilik politikası",
    english: "Hospiva application privacy policy",
    trail: ["/", "/gizlilik/", policy],
    links: [
      { href: deletion, text: "https://hospiva.net/veri-silme/", english: false },
      { href: `${deletion}#english`, text: "https://hospiva.net/veri-silme/", english: true },
    ],
  },
  {
    path: deletion,
    title: "Bilgilerinizin silinmesini isteyin",
    english: "Request deletion of your information",
    trail: ["/", deletion],
    links: [
      { href: policy, text: "Hospiva uygulaması gizlilik politikası", english: false },
      { href: `${policy}#english`, text: "Hospiva application privacy policy", english: true },
    ],
  },
];

interface Link {
  href: string;
  text: string;
  english: boolean;
}

async function read(file: string) {
  const page = {
    links: [] as Link[],
    headings: [] as string[],
    canonical: "",
    data: "",
    englishParts: 0,
    sections: { tr: [], en: [] } as Record<"tr" | "en", string[]>,
    lines: { tr: [], en: [] } as Record<"tr" | "en", string[]>,
  };
  let english = false;
  await new HTMLRewriter()
    .on("#english[lang=en]", {
      element: (element) => {
        page.englishParts++;
        english = true;
        element.onEndTag(() => void (english = false));
      },
    })
    .on("a[href]", {
      element: (element) => void page.links.push({ href: element.getAttribute("href") ?? "", text: "", english }),
      text: ({ text }) => void ((page.links.at(-1) as Link).text += text),
    })
    .on("main h1, main h2, main h3", {
      element: ({ tagName }) => void page.headings.push(`${english ? "en" : "tr"} ${tagName} `),
      text: ({ text }) => void (page.headings[page.headings.length - 1] += text),
    })
    .on(".rows > div", { element: () => void page.sections[english ? "en" : "tr"].push("") })
    .on(".rows h2, .rows h3, .rows p, .rows li", {
      element: ({ tagName }) => {
        const sections = page.sections[english ? "en" : "tr"];
        sections[sections.length - 1] += `${tagName.replace(/h[23]/, "title")} `;
        page.lines[english ? "en" : "tr"].push(`${tagName} `);
      },
      text: ({ text }) => {
        const lines = page.lines[english ? "en" : "tr"];
        lines[lines.length - 1] += text;
      },
    })
    .on("link[rel=canonical]", { element: (element) => void (page.canonical = element.getAttribute("href") ?? "") })
    .on('script[type="application/ld+json"]', { text: ({ text }) => void (page.data += text) })
    .transform(new Response(Bun.file(`dist/${file}`)))
    .text();
  for (const link of page.links) link.text = link.text.trim();
  for (const lines of Object.values(page.lines))
    for (const [index, line] of lines.entries()) lines[index] = line.replaceAll(/\s+/g, " ").trim();
  return page;
}

for (const { path, title, english, trail, links } of expected) {
  const file = `${path.slice(1)}index.html`;

  test(`${path} is a page of its own with an English part`, async () => {
    const page = await read(file);
    expect(page.canonical).toBe(`${origin}${path}`);
    expect(await Bun.file("dist/sitemap-0.xml").text()).toContain(`<loc>${origin}${path}</loc>`);
    expect(page.englishParts).toBe(1);
    expect(page.headings.filter((heading) => heading.includes(" h1 "))).toEqual([`tr h1 ${title}`]);
    expect(page.headings.filter((heading) => heading.startsWith("en h2"))).toEqual([`en h2 ${english}`]);
    expect(page.links).toContainEqual({ href: "#english", text: "English", english: false });
    for (const inEnglish of [false, true])
      expect(page.links).toContainEqual({
        href: "mailto:info@hospiva.net",
        text: "info@hospiva.net",
        english: inEnglish,
      });
    const { itemListElement } = JSON.parse(page.data) as { itemListElement: { item: string; position: number }[] };
    expect(itemListElement.map(({ item }) => item)).toEqual(trail.map((step) => `${origin}${step}`));
    expect(itemListElement.map(({ position }) => position)).toEqual(trail.map((_, index) => index + 1));
  });

  test(`${path} has the same sections, paragraphs and list items in both languages`, async () => {
    const { headings, sections } = await read(file);
    const titles = (start: string) => headings.filter((heading) => heading.startsWith(start)).length;
    expect(titles("tr h2")).toBeGreaterThan(1);
    expect(titles("en h3")).toBe(titles("tr h2"));
    // Section by section the same title, paragraphs, list items and steps.
    expect(sections.tr.join("")).toMatch(/li .*p /);
    expect(sections.en).toEqual(sections.tr);
  });

  test(`${path} links to the other text page in both languages`, async () => {
    const own = (await read(file)).links.filter(({ href }) => [policy, deletion].includes(href.split("#")[0] ?? ""));
    expect(own).toEqual(links);
  });
}

test(`${deletion} says directly below the steps where to see or correct the information`, async () => {
  const { lines } = await read("veri-silme/index.html");
  for (const [language, sentence] of [
    ["tr", "Bilgilerinizi görmek ya da düzeltmek için de aynı adrese yazabilirsiniz."],
    ["en", "You can write to the same address to see or correct your information."],
  ] as const) {
    const lastStep = lines[language].findLastIndex((line) => line.startsWith("li "));
    expect(lines[language].filter((line) => line.startsWith("li "))).toHaveLength(4);
    expect(lines[language][lastStep + 1]).toBe(`p ${sentence}`);
  }
});

test(`${policy} names the comments among what is kept`, async () => {
  const { lines } = await read("gizlilik/uygulama/index.html");
  for (const [language, title, start] of [
    ["tr", "h2 Ne kadar saklanır?", "p Yazışmalar, yorumlar ve form cevapları, klinik ya da siz "],
    ["en", "h3 How long is it kept?", "p Conversations, comments and form answers are kept "],
  ] as const)
    expect(lines[language][lines[language].indexOf(title) + 1]).toStartWith(start);
});

test("no other page links to the text pages", async () => {
  const own = expected.map(({ path }) => `${path.slice(1)}index.html`);
  const files = [...new Bun.Glob("**/*.html").scanSync("dist")];
  expect(own.filter((one) => !files.includes(one))).toEqual([]);
  for (const file of files.filter((one) => !own.includes(one)))
    expect(
      (await read(file)).links.filter(({ href }) => /\/gizlilik\/uygulama|\/veri-silme/.test(href)),
      file,
    ).toEqual([]);
});
