import { expect, test } from "bun:test";

const forbidden: [rule: string, pattern: RegExp][] = [
  ["em dash or en dash", /[\u2013\u2014]/gu],
  // Copyright, registered and trademark signs count as pictographs in Unicode but are plain text here.
  ["emoji", /[[\p{Extended_Pictographic}\p{Regional_Indicator}\u{fe0f}\u{20e3}]--[©®™]]/gv],
];

/** Resolves the escapes of HTML, JavaScript and CSS that could hide a character from the patterns. */
function decode(source: string): string {
  const character = (_: string, hex: string) => {
    const code = Number.parseInt(hex, 16);
    return code <= 0x10ffff ? String.fromCodePoint(code) : "";
  };
  return source
    .replaceAll(/&mdash;?/g, "\u2014")
    .replaceAll(/&ndash;?/g, "\u2013")
    .replaceAll(/&#(\d+);?/g, (_, decimal: string) => character(_, Number(decimal).toString(16)))
    .replaceAll(/&#x([\da-f]+);?/gi, character)
    .replaceAll(/\\u\{([\da-f]+)\}/gi, character)
    .replaceAll(/((?:\\u[\da-f]{4})+)/gi, (units: string) =>
      units.replaceAll(/\\u([\da-f]{4})/gi, (_, unit: string) => String.fromCharCode(Number.parseInt(unit, 16))),
    )
    .replaceAll(/\\([\da-f]{4,6})\s?/gi, character);
}

const files = [...new Bun.Glob("**/*.{html,js,css,svg,txt,xml,json,webmanifest,vtt}").scanSync("dist")].toSorted();

test("the scan covers the built pages", () => {
  expect(files).toContain("index.html");
  expect(files).toContain("404.html");
});

// It lets the large prices of the home page break after the dot. Anywhere else nobody would see it and copy it along.
test("only the three prices of the home page carry a zero width space", async () => {
  const carriers: string[] = [];
  for (const file of files) {
    const text = decode(await Bun.file(`dist/${file}`).text());
    for (const match of text.matchAll(/[^>]*\u200B[^<]*/g)) carriers.push(`${file}: ${match[0]}`);
  }
  expect(carriers).toEqual(["index.html: 4.\u200B900", "index.html: 10.\u200B900", "index.html: 23.\u200B900"]);
});

for (const file of files) {
  for (const [rule, pattern] of forbidden) {
    test(`${file}: no ${rule}`, async () => {
      const text = decode(await Bun.file(`dist/${file}`).text());
      const found = [...text.matchAll(pattern)].map((match) =>
        text.slice(Math.max(0, match.index - 30), match.index + 10),
      );
      expect(found).toEqual([]);
    });
  }
}
