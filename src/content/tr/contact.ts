/** The only place with contact data: every link, line and opening time on the site comes from here. */
export const contact = {
  phone: "+905065229034",
  phoneLabel: "0506 522 90 34",
  email: "info@hospiva.net",
  hoursLabel: "Pazartesi-Cuma 09:00-18:00",
  /** Days as in Date.getDay(), hours as full hours, closed from closesAt on. */
  officeHours: {
    days: [1, 2, 3, 4, 5],
    opensAt: 9,
    closesAt: 18,
    timeZone: "Europe/Istanbul",
    /** Public holidays: a date without a year returns every year. Religious holidays move and are added by year. */
    closedOn: [
      "01-01",
      "04-23",
      "05-01",
      "05-19",
      "07-15",
      "08-30",
      "10-29",
      // Ramazan Bayramı 2027 and 2028, by the calendar of Diyanet
      "2027-03-09",
      "2027-03-10",
      "2027-03-11",
      "2028-02-26",
      "2028-02-27",
      "2028-02-28",
      // Kurban Bayramı 2027 and 2028
      "2027-05-16",
      "2027-05-17",
      "2027-05-18",
      "2027-05-19",
      "2028-05-05",
      "2028-05-06",
      "2028-05-07",
      "2028-05-08",
    ],
    /** The day before the Republic Day and before the religious holidays. */
    shortDays: { dates: ["10-28", "2027-03-08", "2027-05-15", "2028-02-25", "2028-05-04"], closesAt: 13 },
  },
  write: "Demo isteyin",
  call: "Telefonla arayın",
  seePrices: "Paketleri ve fiyatları görün",
  seeOffer: "Bunu demoda canlı görün",
  /** The bar at the bottom of small screens. */
  bar: { write: "WhatsApp’tan yazın", call: "Arayın", closed: "Mesai içinde cevaplarız.", label: "Hızlı iletişim" },
  /** Texts that WhatsApp opens with, by place. The packages carry their own. */
  messages: {
    general: "Merhaba, Hospiva demosu için yazıyorum.",
    offer: "Merhaba, Hospiva’da diş şemasından teklif hazırlamayı canlı görmek istiyorum.",
    undecided: "Merhaba, Hospiva paketlerinden hangisinin kliniğimize uyduğunu sormak istiyorum.",
    howItWorks: "Merhaba, sitenizdeki Sophie örneğini inceledim. Aynı akışı kendi kliniğimiz için konuşmak istiyorum.",
    patientData: "Merhaba, Hospiva’da hasta verisini kimin gördüğü ve nasıl saklandığı hakkında sorularım var.",
    notFound: "Merhaba, sitenizde aradığım sayfayı bulamadım. Hospiva hakkında bilgi rica ediyorum.",
  },
};
