import type { SiteCopy } from "../types.ts";

// The home texts are temporary and only keep the build and the tests running.
export const tr = {
  film: { play: "Filmi oynat", pause: "Filmi durdur", posterAlt: "" },
  home: {
    meta: { title: "Hospiva", description: "Hospiva web sitesi hazırlanıyor." },
    heading: "Hospiva",
    lead: "Web sitesi hazırlanıyor.",
  },
  notFound: {
    meta: { title: "Sayfa bulunamadı", description: "Aradığınız sayfa bulunamadı." },
    heading: "Sayfa bulunamadı",
    back: "Ana sayfa",
  },
} satisfies SiteCopy;
