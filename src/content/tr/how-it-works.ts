import { messaging } from "./messaging.ts";
import { notes, offerNumber, people, shared, stages, tenPercent } from "./samples.ts";

const times = {
  request: "Salı 09:14",
  assignment: "Salı 10:26",
  call: "Salı 10:31",
  followUp: "Perşembe 10:00",
  offer: "Cuma 15:20",
};

export const howItWorks = {
  meta: {
    title: "Nasıl Çalışır: Talepten Tedavi Teklifine | Hospiva",
    description:
      "Sophie Fransa’dan yazdı. Talebi havuza düştü, tercümana atandı, takibi yapıldı, teklifi diş şemasından çıktı. Hospiva’yı ekranlarıyla adım adım görün.",
  },
  heading: { light: "Sophie yazdı.", bold: "Sonra ne oldu?" },
  lead: "Sophie Fransa’dan iki implant soruyor. Talebinden teklifine kadar altı an var; hepsini Hospiva’nın ekranlarından izleyin. Bazılarında işi siz yaparsınız.",
  /** Sophie's six moments, in order. `minutes` is how long she has waited, `owner` who is responsible. */
  moments: {
    request: {
      heading: { light: times.request, bold: "Talep havuza düşer." },
      texts: [
        "Web sitenizdeki form API ile bağlanırsa talep kimse kopyalamadan havuza gelir; bağlantı için kurulum gerekir. Aynı telefon ya da e-posta kayıtlıysa, ikinci kayıt açılırken uyarı çıkar.",
      ],
      lead: { minutes: 1, owner: null },
    },
    assignment: {
      heading: { light: times.assignment, bold: "Bir saat geçti, kimse aramadı." },
      texts: [
        "Sophie 72 dakikadır bekliyor. Rengi kırmızı, yeri listenin başı. Can yönetici; Sophie’yi bir tercümana atar. Siz de seçin.",
      ],
      lead: { minutes: 72, owner: null },
    },
    call: {
      heading: { light: times.call, bold: "Elif arar, üç soruyu cevaplar." },
      texts: [
        "Kaydedince bekleme biter, sandalye boşalır. Sophie aynı kayıtla Hastalar’a geçer. Sonraki takip seçilmezse yarın 10:00 için hatırlatma oluşur.",
      ],
      lead: { minutes: 77, owner: people.elif },
    },
    followUp: {
      heading: { light: times.followUp, bold: "Şimdi bekleyen sizsiniz." },
      texts: [
        "Sophie röntgenini bugün gönderecekti, daha göndermedi. Sıradaki iş kartı Elif’e Sophie’yi ve neden sırada olduğunu gösterir. Elif işi ertelemek isterse neden seçmek zorundadır; neden geçmişe yazılır.",
      ],
    },
    offer: {
      heading: { light: times.offer, bold: "Doktorun planı dişlere yazılır." },
      texts: [
        "Elif dişlere dokunur, tedaviyi ve gelişi seçer; toplam o çalışırken oluşur. Otel ve transfer aynı teklife girer. Üç dokunuşta siz tamamlayın.",
      ],
    },
    delivery: {
      heading: messaging.lastMoment,
      texts: [
        "Sophie %10 indirim istedi. Bu, Elif’in sınırının üstünde; teklif Can onaylamadan çıkmaz. Onaydan sonra tutar değişirse onay düşer.",
        `Dört sayfalık PDF iner. ${messaging.delivery} O sürüm kilitlenir.`,
      ],
    },
  },
  task: {
    greeting: "Günaydın, Elif",
    summary: "Bugün 9 işin var, 2 tanesi tamam. Aşağıdan sırayla gidelim.",
    progress: { done: 2, all: 9 },
    kind: "Sıradaki iş",
    patient: people.sophie,
    stage: stages.waitingForXray,
    reason: "Röntgen / fotoğraf, bugün 10:00",
    remark: "Panoramik röntgenini bugün gönderecekti.",
    contactButtons: messaging.contactButtons,
    postpone: {
      open: shared.postpone,
      close: shared.cancel,
      question: "Yarın 10:00’a ertelensin. Neden?",
      reasons: ["Hasta istedi", shared.unreachable, shared.documentPending, "Doktor yanıtı bekleniyor"],
      done: "Yarın 10:00’a ertelendi. Neden: {reason}. Geçmişe yazıldı.",
    },
    record: "Sonucu kaydet",
    note: `${notes.sample}. ${messaging.contactButtonsNote}`,
  },
  document: {
    line: `Tedavi planı, ${offerNumber}, v1`,
    patient: people.sophie,
    subtitle: "Kişisel diş tedavi planınız",
    facts: [
      { label: "Klinik", value: "Örnek Klinik" },
      { label: "Danışman", value: people.elif },
      { label: "Ziyaret", value: "2" },
      { label: "İndirim", value: tenPercent },
    ],
    total: { label: shared.total, value: 1620 },
    locked: "Gönderildi olarak işaretlendi, v1 kilitli.",
    note: `${notes.sample}. ${messaging.pdfLanguage}`,
  },
  record: {
    heading: { light: "Hepsi", bold: "aynı kayıtta durur." },
    text: "Dosya, röntgen, teklif ve geçmiş hastanın kaydındadır. Pazartesi işi başka bir tercüman devralsa, bu listeyi okuyup devam eder.",
    title: `${people.sophie}, Geçmiş`,
    rows: [
      { time: times.request, text: "Web sitesinden talep geldi." },
      { time: times.assignment, text: "Can Demir, Elif Kaya’ya atadı." },
      { time: times.call, text: "Telefonla ulaşıldı, röntgen istendi." },
      { time: times.followUp, text: `Takip ertelendi: ${shared.documentPending}.` },
      { time: "Cuma 09:40", text: "Panoramik röntgen yüklendi." },
      { time: times.offer, text: "Teklif hazırlandı, v1." },
      { time: messaging.lastMoment.light, text: "İndirim onaylandı, teklif gönderildi." },
    ],
    note: notes.sample,
  },
  closing: {
    heading: "Sizin kliniğinizde bu yol nasıl?",
    text: "Talep nereden geliyor, kim cevaplıyor, teklifi kim hazırlıyor? Anlatın, aynı yolu Hospiva’da birlikte yürüyelim.",
  },
};
