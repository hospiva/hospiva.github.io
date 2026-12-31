const greeting = "Merhaba, Hospiva demosu için yazıyorum.";

/** The only place with contact data: every link, line and opening time on the site comes from here. */
export const contact = {
  phone: "+905065229034",
  phoneLabel: "0506 522 90 34",
  hoursLabel: "Pazartesi-Cuma 09:00-18:00",
  /** Days as in Date.getDay(), hours as full hours, closed from closesAt on. */
  officeHours: { days: [1, 2, 3, 4, 5], opensAt: 9, closesAt: 18, timeZone: "Europe/Istanbul" },
  write: "Demo isteyin",
  call: "Telefonla arayın",
  seePrices: "Paketleri ve fiyatları görün",
  seeOffer: "Bunu demoda canlı görün",
  /** The bar at the bottom of small screens. */
  bar: { write: "WhatsApp’tan yazın", call: "Arayın", closed: "Mesai içinde cevaplarız." },
  /** Texts that WhatsApp opens with, by place. The packages carry their own. */
  messages: {
    general: greeting,
    offer: "Merhaba, Hospiva’da diş şemasından teklif hazırlamayı canlı görmek istiyorum.",
    undecided: "Merhaba, Hospiva paketlerinden hangisinin kliniğimize uyduğunu sormak istiyorum.",
    howItWorks: "Merhaba, sitenizdeki Sophie örneğini inceledim. Aynı akışı kendi kliniğimiz için konuşmak istiyorum.",
    patientData: "Merhaba, Hospiva’da hasta verisini kimin gördüğü ve nasıl saklandığı hakkında sorularım var.",
    demo: `${greeting} Kliniğimizin adı: ... Bize uyan gün ve saat: ...`,
    notFound: "Merhaba, sitenizde aradığım sayfayı bulamadım. Hospiva hakkında bilgi rica ediyorum.",
  },
};
