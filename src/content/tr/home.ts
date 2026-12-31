import { leads } from "./leads.ts";
import { messaging } from "./messaging.ts";
import { notes, people, roles, shared } from "./samples.ts";

export const home = {
  meta: {
    title: "Hospiva | Diş Klinikleri İçin Sağlık Turizmi CRM’i",
    description:
      "Yurt dışından yazan hasta kaç dakikadır bekliyor, hangi tercümanda? Talebi atayın, takibi görün, diş şemasından PDF teklif hazırlayın. Demo isteyin.",
  },
  room: {
    heading: ["Göremediğiniz", "bir bekleme", "salonunuz var."],
    lead: "Hospiva, diş kliniğinize yurt dışından yazan hastanın kaç dakikadır beklediğini ve hangi tercümanda olduğunu gösterir.",
    picture:
      "Mesai sonrası lacivert bir bekleme salonu. Boş koltuklarda ekranı yanan üç telefon duruyor, açık kapıda bir tercüman onlara bakıyor.",
    unassigned: "Kimsede değil",
    listLabel: "Örnek veri: ilk teması bekleyen üç hasta",
    door: "Salon boş görünüyor.",
  },
  sophie: {
    picture: "Akşam, Fransa’da bir mutfak. Elli yaşlarında bir kadın telefonuna bakıp cevap bekliyor.",
    /** The clock runs between these minutes. The spoken form is for screen readers. */
    clock: { from: 6, to: 72, spoken: "1 saat 12 dakika" },
    heading: shared.hourPassed,
    text: "Sophie Fransa’dan iki implant soruyor. Talebi kimsede değil. Cevap alamayan hasta sizi beklemek zorunda değil, başka bir kliniğe de yazabilir.",
    link: "Onu ekranınızda görün",
  },
  desk: {
    heading: "Aynı üç kişi, bu kez ekranınızda.",
    text: "En uzun bekleyen en üstte durur. 15 dakikaya kadar yeşil, bir saate kadar turuncu, sonrası kırmızı. Talebi siz atarsınız, ilk temas kaydedilince bekleme biter.",
    picture: "Kliniğin bankosunda açık bir dizüstü bilgisayar, arkada sabah ışığında bekleme salonu.",
    menu: ["Dashboard", leads.title, "Hastalar", "Takip", "Teklifler"],
    note: notes.fictional,
  },
  offer: {
    heading: "Hastanın beklediği cevap, diş şemasından çıkar.",
    text: "Dişlere dokunun, tedaviyi seçin, hangi gelişte yapılacağını belirleyin. Toplam siz çalışırken oluşur.",
  },
  suitcase: {
    heading: "Bavulu da teklife girer.",
    text: "Hasta dişi için yazar, sonra nerede kalacağını sorar. Otel ve transfer, tedaviyle aynı teklifte durur.",
    picture:
      "Mavi bir odada, diş tedavi koltuğunda önlük takılmış bir bavul oturuyor. Üzerinde muayene lambası yanıyor.",
    note: notes.sample,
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
    note: notes.fictional,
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
  prices: {
    setup: "Aylık ödemede kurulum bir kez ayrıca ücretlendirilir, yıllık peşinde dahildir.",
    link: "Ücretlerin ayrıntısını görün",
    fold: "Neler dahil",
  },
  visitor: {
    picture: "Aynı bekleme salonu sabah ışığında. Dördüncü koltukta tek bir telefon duruyor.",
    you: "Siz",
    justOpened: {
      heading: ["Bu sayfayı", "yeni açtınız."],
      text: "Şu anda yazan bir hastanın bekleme süresi de yeni başladı.",
    },
    later: {
      heading: ["Bu sayfayı açalı", "{duration} oldu."],
      text: "O anda yazan bir hasta da {duration} cevap bekliyor olurdu.",
    },
    minutes: "{minutes} dakika",
    waitingFor: "{minutes} dakikadır",
    waitingLong: "bir saatten uzun süredir",
  },
};
