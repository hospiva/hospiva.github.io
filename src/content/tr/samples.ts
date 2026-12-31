/** Names, labels and records of the example clinic. Every person here is invented. */
export const people = {
  sophie: "Sophie Martin",
  lukas: "Lukas Schneider",
  maria: "Maria Ionescu",
  giulia: "Giulia Rossi",
  elena: "Elena Georgieva",
  elif: "Elif Kaya",
  deniz: "Deniz Yıldız",
  can: "Can Demir",
  selin: "Selin Aras",
};

export const firstNames = { sophie: "Sophie", lukas: "Lukas", maria: "Maria" };

export const roles = { interpreter: "Tercüman", manager: "Yönetici", admin: "Admin" };

/** Turkish case endings follow the name, so the inflected forms are stored with the person. */
export const interpreters = [
  { name: people.elif, short: "Elif", at: "Elif’te", patientOf: "Elif’in hastası" },
  { name: people.deniz, short: "Deniz", at: "Deniz’de", patientOf: "Deniz’in hastası" },
];

export const offerNumber = "TK-2026-0150";

export const stages = {
  newLead: "Yeni lead",
  contacted: "İletişimde",
  waitingForXray: "Röntgen bekleniyor",
  doctorPlan: "Doktor planı",
};

export const notes = {
  sample: "Örnek veri",
  fictional: "Örnek veri. Kişiler kurgudur.",
};

/** Texts that stand in more than one part of the product. */
export const shared = {
  pool: "Havuz",
  phone: "Telefon",
  waiting: "Bekliyor",
  approved: "Onaylandı",
  unreachable: "Ulaşılamadı",
  postpone: "Ertele",
  cancel: "Vazgeç",
  documentPending: "Belge bekleniyor",
  total: "Toplam",
  hourPassed: "Bir saat geçti, kimse aramadı.",
  noRegistration: "Kayıt ve kredi kartı gerekmez.",
  noPatientData: "Mesajınıza hasta bilgisi eklemeyin.",
};

export const tenPercent = "%10";
