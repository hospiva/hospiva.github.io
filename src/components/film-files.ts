import type { ImageMetadata } from "astro";

export type FilmSize = "mobile" | "desktop";
export type FilmPosters = Record<FilmSize, ImageMetadata>;
export interface FilmFootage {
  files: Record<FilmSize, { av1: string; h264: string }>;
  /** True when the files carry a sound track that is worth a button. */
  sound: boolean;
}

const videos = import.meta.glob<string>("/src/assets/film/*.mp4", { query: "?url", import: "default", eager: true });
const images = import.meta.glob<ImageMetadata>("/src/assets/film/*.jpg", { import: "default", eager: true });

function file<T>(files: Record<string, T>, name: string): T {
  const found = files[`/src/assets/film/${name}`];
  if (!found) throw new Error(`Missing film file: src/assets/film/${name}`);
  return found;
}

export const filmPosters = (name: string): FilmPosters => ({
  mobile: file(images, `${name}-poster-mobile.jpg`),
  desktop: file(images, `${name}-poster-desktop.jpg`),
});

export function filmFootage(name: string, { sound }: { sound: boolean }): FilmFootage {
  const files = (size: FilmSize) => ({
    av1: file(videos, `${name}-${size}.av1.mp4`),
    h264: file(videos, `${name}-${size}.h264.mp4`),
  });
  return { files: { mobile: files("mobile"), desktop: files("desktop") }, sound };
}
