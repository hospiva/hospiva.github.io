import type { ImageMetadata } from "astro";

export interface Picture {
  src: ImageMetadata;
  alt: string;
}

export interface PageMeta {
  title: string;
  description: string;
  /** Preview image for shared links. */
  image?: Picture;
}

export interface SiteCopy {
  /** The film refuses to build while posterAlt is empty. */
  film: { play: string; pause: string; posterAlt: string };
  home: { meta: PageMeta; heading: string; lead: string };
  notFound: { meta: PageMeta; heading: string; back: string };
}
