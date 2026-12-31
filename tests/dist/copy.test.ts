import { expect, test } from "bun:test";

/** These words need an approval before they go on a page. */
const needsApproval: [topic: string, pattern: RegExp][] = [
  ["wording about data protection law", /(?:KVKK|GDPR)[^.!?]{0,40}(?:uyum|uygun|onayl)/giu],
  ["wording about certificates", /sertifika|ISO[ -]?\d{4,}|HIPAA/giu],
  ["wording about sign-in steps", /(?:iki|2|çok) (?:adımlı|aşamalı|faktörlü)|çift doğrulama/giu],
  // The word alone, with or without a count, or named as a part of the product. A sentence may begin with it.
  ["menu name outside the agreed list", /^Mesajlar(?:\W*\d+\W*)?$|(?:^|\s)Mesajlar (?:menü|sekme|ekran|sayfa|bölüm)/gu],
];

test("the menu name is found as a label and not in a sentence about messages", () => {
  const found = (text: string) => needsApproval.some(([, pattern]) => text.match(pattern));
  for (const label of ["Mesajlar", "Mesajlar 3", "Mesajlar (3)", "Soldaki Mesajlar menüsü", "Mesajlar ekranı"])
    expect(found(label), label).toBe(true);
  for (const sentence of ["Mesajlar ve form cevapları", "Mesajlar gelir."])
    expect(found(sentence), sentence).toBe(false);
});

const pictures = "Görsellerdeki kişiler ve mekânlar yapay zekâ ile üretildi.";

/** Every note beside example data, by page, as often as it is shown. */
const sampleNotes: Record<string, string[]> = {
  "index.html": [
    "Örnek veri: ilk teması bekleyen üç hasta",
    "Örnek veri",
    "Örnek veri. Kişiler kurgudur.",
    "Örnek veri, tutarlar kurgudur.",
    "Örnek veri",
    "Örnek veri. Sınırlar kliniğinize göre ayarlanır.",
    "Örnek veri. Kişiler kurgudur.",
  ],
  "hasta-verisi/index.html": ["Örnek veri. Tercüman: Elif Kaya.", "Örnek veri. Kişiler kurgudur.", "Örnek veri"],
  "nasil-calisir/index.html": [
    "Örnek veri",
    "Örnek veri",
    "Örnek veri",
    "Örnek veri. Ara, WhatsApp ve Viber düğmeleri tercümanın kendi uygulamasını açar; konuşma Hospiva’ya gelmez, sonucu tercüman kaydeder.",
    "Örnek veri, tutarlar kurgudur.",
    "Örnek veri. PDF Türkçe hazırlanır; hastaya kendi dilinde anlatan yine tercümanınızdır.",
  ],
};

interface Page {
  /** Visible texts and the labels that a screen reader reads. */
  texts: string[];
  numbers: { called: string[]; written: string[] };
}

async function read(file: string): Promise<Page> {
  const page: Page = { texts: [], numbers: { called: [], written: [] } };
  let text = "";
  const flush = () => {
    const line = text.replaceAll("&amp;", "&").replaceAll(/\s+/gu, " ").trim();
    if (line) page.texts.push(line);
    text = "";
  };
  await new HTMLRewriter()
    .on("title, body *:not(script)", {
      element: (element) => {
        flush();
        for (const name of ["aria-label", "alt"]) {
          const label = element.getAttribute(name);
          if (label) page.texts.push(label);
        }
        const link = element.getAttribute("href") ?? "";
        const called = /^tel:(.+)$/.exec(link)?.[1];
        const written = /^https:\/\/wa\.me\/(\d+)/.exec(link)?.[1];
        if (called) page.numbers.called.push(called);
        if (written) page.numbers.written.push(`+${written}`);
      },
      text: (chunk) => void (text += chunk.text),
    })
    .on("meta[name=description], meta[property='og:description']", {
      element: (element) => void page.texts.push(element.getAttribute("content") ?? ""),
    })
    .transform(new Response(Bun.file(`dist/${file}`)))
    .text();
  flush();
  return page;
}

const files = [...new Bun.Glob("**/*.html").scanSync("dist")].toSorted();
const pages = new Map(await Promise.all(files.map(async (file) => [file, await read(file)] as const)));

for (const [file, { texts, numbers }] of pages) {
  test(`${file} uses only approved wording`, () => {
    // Also across elements, so that wording in several parts does not hide.
    const written = [...texts, texts.join(" ")];
    // Also in Turkish small letters, because a pattern does not pair a capital İ with i.
    const all = [...written, ...written.map((one) => one.toLocaleLowerCase("tr"))];
    for (const [topic, pattern] of needsApproval)
      expect(
        all.flatMap((one) => one.match(pattern) ?? []),
        topic,
      ).toEqual([]);
  });

  test(`${file} says where its pictures and its example data come from`, () => {
    expect(texts.filter((one) => one === pictures)).toHaveLength(1);
    expect(texts.filter((one) => one.startsWith("Örnek veri"))).toEqual(sampleNotes[file] ?? []);
  });

  test(`${file} shows the number that it calls and writes to`, () => {
    const shown = texts.flatMap((one) => one.match(/0\d{3} \d{3} \d{2} \d{2}/g) ?? []);
    const dialled = new Set([...numbers.called, ...numbers.written]);
    expect(numbers.written.length).toBeGreaterThan(0);
    expect(numbers.called.length).toBeGreaterThan(0);
    expect(shown.length).toBeGreaterThan(0);
    expect(dialled.size).toBe(1);
    expect(new Set(shown.map((one) => `+9${one.replaceAll(" ", "")}`))).toEqual(dialled);
  });
}

test("the privacy page names who runs the site, in the list with the other facts", async () => {
  const facts: { title: string; text: string }[] = [];
  await new HTMLRewriter()
    .on(".plain dl > div", { element: () => void facts.push({ title: "", text: "" }) })
    .on(".plain dl > div > dt", { text: ({ text }) => void (facts.at(-1)!.title += text) })
    .on(".plain dl > div > dd", { text: ({ text }) => void (facts.at(-1)!.text += text) })
    .transform(new Response(Bun.file("dist/gizlilik/index.html")))
    .text();
  expect(facts.map(({ title }) => title)).toContain("Çerez yok.");
  expect(facts).toContainEqual({ title: "Bu siteyi kim işletir?", text: "Mehmet Fatih Dayan (Pixelon)." });
});
