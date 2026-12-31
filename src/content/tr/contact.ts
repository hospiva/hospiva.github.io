/** The only place with contact data: every link, line and opening time on the site comes from here. */
export const contact = {
  phone: "+905065229034",
  phoneLabel: "0506 522 90 34",
  whatsappText: "Merhaba, Hospiva demosu için yazıyorum.",
  /** Lines that the visitor's choices add to the message. */
  message: {
    packageName: "Paket: {value}",
    clinicType: "Klinik türü: {value}",
    teamSize: "Ekip: {value}",
    bestTime: "Uygun saat: {value}",
  },
  hoursLabel: "Pazartesi-Cuma 09:00-18:00",
  /** Days as in Date.getDay(), hours as full hours, closed from closesAt on. */
  officeHours: { days: [1, 2, 3, 4, 5], opensAt: 9, closesAt: 18, timeZone: "Europe/Istanbul" },
  write: "Demo isteyin",
  call: "Telefonla arayın",
};
