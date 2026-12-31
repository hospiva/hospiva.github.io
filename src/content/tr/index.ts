import { approval } from "./approval.ts";
import { changeLog } from "./change-log.ts";
import { contact } from "./contact.ts";
import { demo } from "./demo.ts";
import { film } from "./film.ts";
import { helper } from "./helper.ts";
import { home } from "./home.ts";
import { howItWorks } from "./how-it-works.ts";
import { leads } from "./leads.ts";
import { messaging } from "./messaging.ts";
import { offer } from "./offer.ts";
import { patientData } from "./patient-data.ts";
import { pricing } from "./pricing.ts";
import { privacy } from "./privacy.ts";
import { interpreters, notes, roles } from "./samples.ts";

export const tr = {
  site: {
    name: "Hospiva",
    skip: "İçeriğe geç",
    homeLink: "Hospiva ana sayfa",
    signature: "Hospiva bir Pixelon ürünüdür.",
    menu: { label: "Ana menü", open: "Menü", close: "Kapat" },
    footerLabel: "Alt menü",
    pages: {
      howItWorks: "Nasıl çalışır",
      patientData: "Hasta verisi",
      pricing: "Paketler",
      demo: "Demo",
      privacy: "Gizlilik",
    },
  },
  contact,
  messaging,
  notes,
  roles,
  interpreters,
  leads,
  offer,
  approval,
  changeLog,
  film,
  helper,
  home,
  howItWorks,
  patientData,
  demo,
  pricing,
  privacy,
  notFound: {
    meta: { title: "Sayfa bulunamadı | Hospiva", description: "Aradığınız sayfa burada değil." },
    heading: { light: "Bu sandalye", bold: "boş." },
    lead: "Aradığınız sayfa burada değil. Adres değişmiş ya da yanlış yazılmış olabilir.",
    back: "Ana sayfaya dönün",
  },
};
