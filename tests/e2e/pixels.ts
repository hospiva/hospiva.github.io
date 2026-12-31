import type { Locator, Page } from "@playwright/test";

/** The luminance of every pixel of a picture. An empty page reads it, because the site itself allows no foreign image. */
export async function luminances(page: Page, picture: Buffer): Promise<number[]> {
  const reader = await page.context().newPage();
  const found = await reader.evaluate(async (source) => {
    const image = new Image();
    image.src = `data:image/png;base64,${source}`;
    await image.decode();
    const canvas = document.createElement("canvas");
    [canvas.width, canvas.height] = [image.width, image.height];
    const context = canvas.getContext("2d");
    if (!context) throw new Error("no canvas");
    context.drawImage(image, 0, 0);
    const { data } = context.getImageData(0, 0, image.width, image.height);
    const part = (at: number) => {
      const value = (data[at] ?? 0) / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    };
    const light: number[] = [];
    for (let at = 0; at < data.length; at += 4)
      light.push(0.2126 * part(at) + 0.7152 * part(at + 1) + 0.0722 * part(at + 2));
    return light;
  }, picture.toString("base64"));
  await reader.close();
  return found;
}

const linear = (value: number): number =>
  value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4;

export const contrast = (one: number, two: number): number => (Math.max(one, two) + 0.05) / (Math.min(one, two) + 0.05);

/**
 * The words of a text that are hard to read over the picture behind them: more than one letter pixel in ten has less
 * contrast than `least`. Each comes with its share of such pixels in per cent.
 */
export async function faintWords(page: Page, text: Locator, least: number): Promise<Record<string, number>> {
  const { ink, words } = await text.evaluate((node: HTMLElement) => {
    const found: { word: string; left: number; right: number; top: number; bottom: number }[] = [];
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const { currentNode } = walker;
      for (const { 0: word, index } of (currentNode.textContent ?? "").matchAll(/\S+/g)) {
        const range = document.createRange();
        range.setStart(currentNode, index);
        range.setEnd(currentNode, index + word.length);
        const { left, right, top, bottom } = range.getBoundingClientRect();
        found.push({ word, left, right, top, bottom });
      }
    }
    return { ink: getComputedStyle(node).color, words: found };
  });
  if (words.length === 0) throw new Error("There is no text to read");
  const x = Math.floor(Math.min(...words.map(({ left }) => left)));
  const y = Math.floor(Math.min(...words.map(({ top }) => top)));
  const width = Math.ceil(Math.max(...words.map(({ right }) => right))) - x;
  const height = Math.ceil(Math.max(...words.map(({ bottom }) => bottom))) - y;
  const painted = async (color: string) => {
    await text.evaluate((node: HTMLElement, fill) => {
      for (const part of [node, ...node.querySelectorAll<HTMLElement>("*")]) {
        part.style.setProperty("transition", "none", "important");
        part.style.setProperty("-webkit-text-fill-color", fill, "important");
      }
    }, color);
    return luminances(page, await page.screenshot({ clip: { x, y, width, height } }));
  };
  // Letters are where white and black text differ, so they are found on every ground.
  const [white, black, ground] = [await painted("white"), await painted("black"), await painted("transparent")];
  await text.evaluate((node: HTMLElement) => {
    for (const part of [node, ...node.querySelectorAll<HTMLElement>("*")])
      for (const name of ["transition", "-webkit-text-fill-color"]) part.style.removeProperty(name);
  });
  const [red = 0, green = 0, blue = 0] = (ink.match(/[\d.]+/g) ?? []).map((value) => linear(Number(value)));
  const letter = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  const faint: Record<string, number> = {};
  for (const { word, left, right, top, bottom } of words) {
    let [all, weak] = [0, 0];
    for (let row = Math.floor(top) - y; row < Math.ceil(bottom) - y; row++)
      for (let column = Math.floor(left) - x; column < Math.ceil(right) - x; column++) {
        const at = row * width + column;
        if ((white[at] ?? 0) - (black[at] ?? 0) < 0.5) continue;
        all++;
        if (contrast(ground[at] ?? 0, letter) < least) weak++;
      }
    if (all === 0) throw new Error(`"${word}" is not on the screen`);
    if (weak / all > 0.1) faint[word] = Math.round((100 * weak) / all);
  }
  return faint;
}
