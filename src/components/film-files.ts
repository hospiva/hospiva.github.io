export type FilmSize = "mobile" | "desktop";
export type FilmFiles = Record<FilmSize, { av1: string; h264: string }>;

const videos = import.meta.glob<string>("/src/assets/film/*.mp4", { query: "?url", import: "default", eager: true });

function file(name: string): string {
  const found = videos[`/src/assets/film/${name}`];
  if (!found) throw new Error(`Missing film file: src/assets/film/${name}`);
  return found;
}

export function filmFiles(name: string): FilmFiles {
  const files = (size: FilmSize) => ({
    av1: file(`${name}-${size}.av1.mp4`),
    h264: file(`${name}-${size}.h264.mp4`),
  });
  return { mobile: files("mobile"), desktop: files("desktop") };
}
