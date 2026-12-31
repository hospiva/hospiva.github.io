import { shared } from "./samples.ts";

/** Statements about messaging, kept together. */
export const messaging = {
  whoTalks: "Hospiva çeviri yapmaz, hastaya mesaj göndermez. Hastayla tercümanınız konuşur.",
  pdf: "Hazır olunca dört sayfalık PDF iner, hastaya siz iletirsiniz.",
  importQuestion: "WhatsApp yazışmaları içeri gelir mi?",
  importAnswer: "Hayır. Hasta kaydındaki düğme WhatsApp’ı açar, konuşma orada kalır. Sonucu tercümanınız kaydeder.",
  channels: [shared.phone, "WhatsApp", "Viber"],
  contactButtons: ["Ara", "WhatsApp", "Viber"],
  contactButtonsNote:
    "Ara, WhatsApp ve Viber düğmeleri tercümanın kendi uygulamasını açar; konuşma Hospiva’ya gelmez, sonucu tercüman kaydeder.",
  delivery: "Elif onu Sophie’ye kendi kanalından gönderir ve teklifi gönderildi diye işaretler.",
  pdfLanguage: "PDF Türkçe hazırlanır; hastaya kendi dilinde anlatan yine tercümanınızdır.",
  lastMoment: { light: "Cuma 16:05", bold: "Can onaylar, Elif iletir." },
};
