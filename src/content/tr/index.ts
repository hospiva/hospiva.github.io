import { appPrivacy } from "./app-privacy.ts";
import { approval } from "./approval.ts";
import { changeLog } from "./change-log.ts";
import { contact } from "./contact.ts";
import { dataDeletion } from "./data-deletion.ts";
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
    questions: "Sorular",
    /** The link from a Turkish text to its English part. */
    english: "English",
    /** Has to stay as long as generated pictures are shown. */
    pictures: "Görsellerdeki kişiler ve mekânlar yapay zekâ ile üretildi.",
    preview: "Göremediğiniz bir bekleme salonunuz var. Karanlık salonda ekranı yanan üç telefon.",
    pages: {
      howItWorks: "Nasıl çalışır",
      patientData: "Hasta verisi",
      pricing: "Fiyatlar",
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
  appPrivacy,
  dataDeletion,
  notFound: {
    meta: { title: "Sayfa bulunamadı | Hospiva", description: "Aradığınız sayfa burada değil." },
    heading: ["Bu koltuk", "boş."],
    picture: "Karanlık bekleme salonunda boş bir koltuk.",
    lead: "Aradığınız sayfa burada değil. Adres değişmiş ya da yanlış yazılmış olabilir.",
    back: "Ana sayfaya dönün",
    write: "Bize yazın",
  },
};
