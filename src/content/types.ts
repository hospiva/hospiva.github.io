export interface PageMeta {
  title: string;
  description: string;
}

/** A heading that breaks at chosen places. The lines read as one sentence. */
export type HeadingLines = readonly string[];
