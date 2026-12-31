import type { Lead } from "../../model/leads.ts";
import { messaging } from "./messaging.ts";
import { people, shared } from "./samples.ts";

export const leads = {
  sample: [
    {
      id: "sophie",
      name: people.sophie,
      country: "Fransa",
      language: "Fransızca",
      source: "Web sitesi",
      minutes: 72,
      owner: null,
    },
    {
      id: "lukas",
      name: people.lukas,
      country: "Almanya",
      language: "Almanca",
      source: "Google Ads",
      minutes: 52,
      owner: people.deniz,
    },
    {
      id: "maria",
      name: people.maria,
      country: "Romanya",
      language: "Romence",
      source: "Instagram",
      minutes: 6,
      owner: people.elif,
    },
  ] as Lead[],
  title: "Yeni Leadler",
  waitingCount: "{count} lead ilk temas bekliyor.",
  noneWaiting: "Bekleyen lead yok.",
  units: { hour: "sa", minute: "dk" },
  tones: { ok: "Zamanında", mid: shared.waiting, late: "Gecikti" },
  unassigned: `${shared.pool}, atanmamış`,
  owner: "Sorumlu: {name}",
  source: "Kaynak: {source}",
  assign: "Ata",
  contact: "İlk temas",
  cancel: shared.cancel,
  assignQuestion: "Kime atansın?",
  contactForm: {
    channel: { question: "1. Nasıl ulaştınız?", answers: messaging.channels },
    result: { question: "2. Sonuç?", answers: ["Ulaşıldı", shared.unreachable, "Tekrar aranacak"] },
    next: { question: "3. Sonraki takip", answers: ["Bugün 17:00", "Yarın 10:00", "2 gün sonra"], preselected: 1 },
    note: "Seçmezseniz yarın 10:00 için hatırlatma oluşur.",
    save: "Kaydet ve Hastalar’a taşı",
  },
  assigned: "{name}, {owner} adlı tercümana atandı.",
  contacted: "{name} Hastalar’a geçti. Sonraki takip: {next}.",
  done: { title: "Hepsiyle ilk temas kuruldu", text: "Yeni lead gelince burada göreceksiniz." },
  time: { first: "10 dakika geçsin", more: "10 dakika daha", restart: "Başa al" },
};
