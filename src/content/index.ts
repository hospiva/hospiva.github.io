import { tr } from "./tr/index.ts";

/** Turkish is the reference: a further language has to carry the same texts. */
export type SiteCopy = typeof tr;
export const locales = { tr } satisfies Record<string, SiteCopy>;
export type Locale = keyof typeof locales;
export const defaultLocale: Locale = "tr";
export const copyFor = (locale: Locale): SiteCopy => locales[locale];
