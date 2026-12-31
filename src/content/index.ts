import { tr } from "./tr/index.ts";
import type { SiteCopy } from "./types.ts";

export const locales = { tr } satisfies Record<string, SiteCopy>;
export type Locale = keyof typeof locales;
export const defaultLocale: Locale = "tr";
export const copyFor = (locale: Locale): SiteCopy => locales[locale];
