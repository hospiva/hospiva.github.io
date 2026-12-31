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

/** A heading in two or three weights. The parts read as one sentence. */
export interface HeadingParts {
  light: string;
  medium?: string;
  bold: string;
}
