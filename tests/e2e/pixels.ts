import type { Page } from "@playwright/test";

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

export const contrast = (one: number, two: number): number => (Math.max(one, two) + 0.05) / (Math.min(one, two) + 0.05);
