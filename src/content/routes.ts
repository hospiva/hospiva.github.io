import type { SiteCopy } from "./index.ts";

export type PageKey = keyof SiteCopy["site"]["pages"];

export const homePath = "/";
/** The questions on the home page, for links from every page. */
export const questionsPath = "/#sorular";
export const paths: Record<PageKey, string> = {
  howItWorks: "/nasil-calisir/",
  patientData: "/hasta-verisi/",
  pricing: "/fiyatlar/",
  demo: "/demo/",
  privacy: "/gizlilik/",
};

/** The text pages about the application. Whoever needs them gets the address, the site itself does not link to them. */
export const appPrivacyPath = "/gizlilik/uygulama/";
export const dataDeletionPath = "/veri-silme/";

export const menuPages: PageKey[] = ["howItWorks", "patientData", "pricing", "demo"];
export const footerPages: PageKey[] = [...menuPages, "privacy"];
