import type { FilmFootage, FilmPosters } from "@/components/film-files.ts";
import desktopAv1 from "./assets/clip-desktop.av1.mp4?url";
import desktopH264 from "./assets/clip-desktop.h264.mp4?url";
import mobileAv1 from "./assets/clip-mobile.av1.mp4?url";
import mobileH264 from "./assets/clip-mobile.h264.mp4?url";
import desktop from "./assets/clip-poster-desktop.jpg";
import mobile from "./assets/clip-poster-mobile.jpg";

export const posters: FilmPosters = { mobile, desktop };
export const files: FilmFootage["files"] = {
  mobile: { av1: mobileAv1, h264: mobileH264 },
  desktop: { av1: desktopAv1, h264: desktopH264 },
};
