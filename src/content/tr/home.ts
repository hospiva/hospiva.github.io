import { messaging } from "./messaging.ts";
import { people, roles, shared } from "./samples.ts";

export const home = {
  meta: {
    title: "Hospiva | Diş Klinikleri İçin Sağlık Turizmi CRM’i",
    description:
      "Yurt dışından yazan hasta kaç dakikadır bekliyor, hangi tercümanda? Talebi atayın, takibi görün, diş şemasından PDF teklif hazırlayın. Demo isteyin.",
  },
  room: {
    heading: { light: "Göremediğiniz", medium: "bir bekleme", bold: "salonunuz var." },
    lead: "Yurt dışından yazan hastalar orada cevap bekliyor. Hospiva, diş kliniğinize kimin kaç dakikadır beklediğini ve hangi tercümanda olduğunu gösterir.",
    contactNote: "WhatsApp’tan yazın ya da arayın:",
    unassigned: "Kimsede değil",
    limits: { mid: "1 saat", ok: "15 dakika" },
    listLabel: "Örnek veri: ilk teması bekleyen üç hasta",
  },
  leads: {
    heading: "Aynı üç kişi, bu kez ekranınızda.",
    order: "En uzun bekleyen en üstte durur. Salondaki her minder 15 dakikaydı; ekrandaki renkler aynı kurala uyar.",
    key: { ok: "15 dakikaya kadar yeşil", mid: "Bir saate kadar turuncu", late: "Sonrası kırmızı" },
    assigning: "Havuzdaki talebi bir tercümana siz atarsınız. İlk temas kaydedilince bekleme biter, sandalye boşalır.",
  },
  offer: {
    heading: "Hastanın beklediği cevap, diş şemasından çıkar.",
    text: "Dişlere dokunun, tedaviyi seçin, hangi gelişte yapılacağını belirleyin. Toplam siz çalışırken oluşur.",
  },
  approval: {
    heading: "Sınırı aşan indirim sizi bekler.",
    text: "İndirim sınırını siz koyarsınız. Tercüman bu sınırın içinde serbesttir; aşarsa teklif onayınız olmadan çıkmaz.",
  },
  access: {
    heading: "Elif’in salonunda Lukas yok.",
    text: "Tercüman yalnızca kendi hastalarını ve havuzu görür. Yönetici bütün salonu görür.",
    viewer: people.elif,
    switchLabel: "Kimin gözünden bakıyorsunuz?",
    views: [
      { role: "interpreter", label: `${roles.interpreter} Elif` },
      { role: "manager", label: `${roles.manager} Can` },
    ],
    inPool: "Havuzda",
    hidden: "Elif görmez",
    listLabel: "Örnek salon: Sophie havuzda, Lukas Deniz’in hastası, Maria Elif’in hastası",
    liveLog: "Bu sayfada atadığınız talep, onayladığınız indirim de bu listeye düşer. Sayfayı kapatınca silinir.",
    link: "Hasta verisini kim görür",
  },
  firstCustomer: {
    heading: "İlk müşterimiz Dentasay.",
    name: "Dentasay",
    text: "2016’dan bu yana İstanbul, Kuşadası, Mardin ve Burgaz’daki kliniklerinde hasta kabul eden bir diş klinikleri grubu.",
  },
  answers: {
    heading: "Siz sormadan söyleyelim.",
    items: [
      {
        question: "Telefondan kullanılır mı?",
        answer:
          "Telefonda açılır, ama günlük iş için bilgisayar gerekir. Hospiva bugün bilgisayar ekranı için tasarlandı.",
      },
      {
        question: "Klinik programımın yerine geçer mi?",
        answer:
          "Hayır. Hospiva bir sağlık turizmi CRM’idir, talepten teklife kadarki işi tutar. Kliniğinizin hasta takip programı çalışmaya devam eder.",
      },
      { question: messaging.importQuestion, answer: messaging.importAnswer },
      {
        question: "Tercüman ayrılırsa hastaları ne olur?",
        answer: "Kayıtlar klinikte kalır. Hesabı kapatırken hastaları kimin devralacağını seçersiniz.",
      },
      {
        question: "Demoda ne olacak?",
        answer: `Kliniğinizdeki akışı konuşuruz, Hospiva’yı canlı gösteririz. ${shared.noRegistration}`,
        link: "Görüşme nasıl geçer",
      },
    ] as { question: string; answer: string; link?: string }[],
  },
  visitor: {
    justOpened: {
      light: "Bu sayfayı",
      bold: "yeni açtınız.",
      text: "Şu anda yazan bir hastanın bekleme süresi de yeni başladı.",
    },
    light: "Bu sayfayı açalı",
    bold: "{duration} oldu.",
    minutes: "{minutes} dakika",
    text: "O anda yazan bir hasta da {duration} cevap bekliyor olurdu. {colour}",
    waitingFor: "{minutes} dakikadır",
    waitingLong: "bir saatten uzun süredir",
    colours: { ok: "Şimdilik yeşil.", mid: "Rengi artık turuncu.", late: "Rengi artık kırmızı." },
    closing: "Bize yazın, kliniğinizdeki akışı birlikte konuşalım ve Hospiva’yı canlı gösterelim.",
  },
};
