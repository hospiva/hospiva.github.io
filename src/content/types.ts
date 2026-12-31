export interface PageMeta {
  title: string;
  description: string;
}

/** A paragraph, a list or numbered steps. A text may have places for links, such as "{email}". */
export type TextBlock = string | { list: string[] } | { steps: string[] };

export interface TextPart {
  title: string;
  intro: string;
  sections: { title?: string; blocks: TextBlock[] }[];
  updated?: string;
}

/** A page of plain text in Turkish with its English version below. */
export interface TextPageCopy {
  meta: PageMeta;
  turkish: TextPart;
  english: TextPart;
}

/** A heading that breaks at chosen places. The lines read as one sentence. */
export type HeadingLines = readonly string[];
