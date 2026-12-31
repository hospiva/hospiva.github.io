import type { SiteCopy } from "./index.ts";

export type PageKey = keyof SiteCopy["site"]["pages"];

export const homePath = "/";
export const paths: Record<PageKey, string> = {
  howItWorks: "/nasil-calisir/",
  patientData: "/hasta-verisi/",
  pricing: "/fiyatlar/",
  demo: "/demo/",
  privacy: "/gizlilik/",
};

/** Pages in the header menu. The price page joins as soon as there are packages. */
export const menuPages = ({ pricing }: SiteCopy): PageKey[] => [
  "howItWorks",
  "patientData",
  ...(pricing.packages.length > 0 ? (["pricing"] as const) : []),
  "demo",
];
export const footerPages = (copy: SiteCopy): PageKey[] => [...menuPages(copy), "privacy"];
