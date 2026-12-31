import { expect, test } from "bun:test";
import { tr } from "../../src/content/tr/index.ts";

function* texts(value: unknown): Generator<string> {
  if (typeof value === "string") yield value;
  else if (value !== null && typeof value === "object") for (const child of Object.values(value)) yield* texts(child);
}

test("texts are complete, trimmed, and use typographic apostrophes and no long dashes", () => {
  const wrong = [...texts(tr)].filter(
    (text) => text.trim() !== text || !text || /['"\u2013\u2014]|undefined/.test(text),
  );
  expect(wrong).toEqual([]);
});

test("no text is written twice", async () => {
  const seen = new Map<string, string>();
  const repeated: string[] = [];
  for (const file of new Bun.Glob("src/content/tr/*.ts").scanSync(".")) {
    const source = (await Bun.file(file).text()).replaceAll(/^import .*$/gm, "");
    for (const [, text = ""] of source.matchAll(/["`]([^"`\n]*)["`]/g)) {
      // Plain lower case words are keys of the code, not copy. Product names cannot be said in another way.
      if (/^[a-zA-Z-]*$/.test(text) && !/^[A-Z][a-z]{3}/.test(text)) continue;
      if (["WhatsApp", "Viber"].includes(text)) continue;
      if (seen.has(text)) repeated.push(`${text} (${seen.get(text)}, ${file})`);
      seen.set(text, file);
    }
  }
  expect(seen.size).toBeGreaterThan(200);
  expect(repeated).toEqual([]);
});
