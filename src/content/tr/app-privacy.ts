import type { TextPageCopy } from "../types.ts";

const title = "Hospiva uygulaması gizlilik politikası";
const address = "{email}";

/** The privacy policy of the application, not of this site. Change the date in both languages with every edit. */
export const appPrivacy: TextPageCopy = {
  meta: {
    title,
    description:
      "Hospiva, kliniklerin hasta taleplerini ve yazışmalarını takip ettiği bir programdır. Programı Mehmet Fatih Dayan (Pixelon) geliştirir ve işletir.",
  },
  turkish: {
    title,
    intro:
      "Hospiva, kliniklerin hasta taleplerini ve yazışmalarını takip ettiği bir programdır. Programı Mehmet Fatih Dayan (Pixelon) geliştirir ve işletir. Bu sayfa, bir klinik WhatsApp hattını, Facebook sayfasını, Instagram hesabını ya da reklam formlarını Hospiva’ya bağlarsa oradan kliniğe yazan ya da başvuran kişilerin hangi bilgisinin saklandığını anlatır.",
    sections: [
      {
        title: "Hangi bilgiler gelir?",
        blocks: [
          {
            list: [
              "Kanalda görünen adınız, kullanıcı adınız ve kanalın bildirdiği telefon numaranız.",
              "Kliniğe yazdığınız ve kliniğin size yazdığı mesajlar, gönderdiğiniz fotoğraf, video, ses, belge, konum ve kişi kartları, mesajların saati ve iletilme durumu.",
              "Kliniğin gönderilerine yazdığınız yorumlar ve yorumun altında durduğu gönderi.",
              "Kliniğin Facebook ya da Instagram’daki reklam formunu doldurursanız, forma yazdığınız cevaplar ve başvurunun hangi reklamdan geldiği.",
              "Klinik WhatsApp hattını bağlarken eski yazışmaları da paylaşmayı seçerse, o hattaki son altı aya kadar olan birebir yazışmalar ve kişilerin telefonda kayıtlı adları. Grup yazışmaları gelmez.",
            ],
          },
        ],
      },
      {
        title: "Ne için kullanılır?",
        blocks: [
          "Kliniğin size cevap verebilmesi, talebinizi takip edebilmesi ve gerektiğinde size WhatsApp’tan hatırlatma ya da duyuru gönderebilmesi için. Pixelon bu bilgileri satmaz, kendi reklamında kullanmaz ve başka bir klinikle paylaşmaz.",
          "Bir reklam formu doldurduysanız klinik, başvurunuzun sonucunu Meta’ya bildirmeyi seçebilir. Bu durumda Meta’ya yalnızca başvurunun Meta’daki numarası, geldiği aşama ve tarihi gider. Adınız, telefonunuz, yazışmalarınız ve tedavinizle ilgili bilgiler bu bildirimde yer almaz.",
        ],
      },
      {
        title: "Kim görür?",
        blocks: [
          "Kliniğin Hospiva’da hesabı olan ve yetki verdiği çalışanları. Pixelon’un yetkili kişileri, programın bakımı ve destek için gerektiğinde erişebilir.",
        ],
      },
      {
        title: "Nerede durur?",
        blocks: [
          "Uygulamanın veritabanı ve dosyaları Railway şirketinin Hollanda’daki sunucularındadır. Railway bir ABD şirketidir ve hizmeti verirken bu bilgileri ABD’den de işleyebilir. Mesajlar ve form cevapları ayrıca Meta’nın hizmetlerinden geçer, orada Meta’nın kendi gizlilik kuralları geçerlidir.",
        ],
      },
      {
        title: "Ne kadar saklanır?",
        blocks: [
          "Yazışmalar, yorumlar ve form cevapları, klinik ya da siz silinmesini isteyene kadar saklanır. Bir mesajı kanalda herkesten silerseniz ve kanal bunu bildirirse, mesajın metni ve dosyası Hospiva’daki görüşmeden de kaldırılır. Klinik bir dosyayı daha önce hasta kaydınıza eklediyse o kopya kalır, onun için silme talebi gerekir.",
        ],
      },
      {
        title: "Klinik bağlantıyı keserse",
        blocks: ["Yeni mesaj gelmez ve hesaba erişim anahtarı silinir. Eski yazışmalar silme istenene kadar durur."],
      },
      {
        title: "Bilgilerinizi görmek, düzeltmek ya da sildirmek isterseniz",
        blocks: ["Adımlar {deletion} sayfasındadır."],
      },
      { title: "İletişim:", blocks: [address] },
    ],
    updated: "Son güncelleme: 2 Ocak 2027",
  },
  english: {
    title: "Hospiva application privacy policy",
    intro:
      "Hospiva is a program clinics use to follow patient requests and conversations. It is developed and operated by Mehmet Fatih Dayan (Pixelon). This page explains which information is kept about people who write or apply to a clinic, if that clinic connects its WhatsApp number, Facebook page, Instagram account or lead ad forms to Hospiva.",
    sections: [
      {
        title: "What information is received?",
        blocks: [
          {
            list: [
              "Your name as shown on the channel, your username, and your phone number if the channel provides it.",
              "The messages you send to the clinic and the clinic sends to you, the photos, videos, audio, documents, locations and contact cards you send, and the time and delivery status of the messages.",
              "The comments you write on the clinic’s posts and the post they belong to.",
              "If you fill in the clinic’s lead ad form on Facebook or Instagram, your answers and the ad your application came from.",
              "If the clinic chooses to share past conversations when connecting its WhatsApp number, the one-to-one conversations of that number for up to the last six months and the names saved on the phone. Group conversations are not received.",
            ],
          },
        ],
      },
      {
        title: "What is it used for?",
        blocks: [
          "So that the clinic can answer you, follow your request and, when needed, send you reminders or announcements on WhatsApp. Pixelon does not sell this information, does not use it for its own advertising and does not share it with another clinic.",
          "If you filled in a lead ad form, the clinic may choose to report the outcome of your application to Meta. In that case only Meta’s own number for the application, the stage it reached and the date are sent. Your name, phone number, conversations and information about your treatment are not part of this report.",
        ],
      },
      {
        title: "Who can see it?",
        blocks: [
          "The clinic’s staff who have a Hospiva account and were given permission. Authorized people at Pixelon may access it when needed for maintenance and support.",
        ],
      },
      {
        title: "Where is it kept?",
        blocks: [
          "The application’s database and files are on servers of Railway in the Netherlands. Railway is a company based in the United States and may also process this information from there while it provides the service. Messages and form answers also pass through Meta’s services, where Meta’s own privacy rules apply.",
        ],
      },
      {
        title: "How long is it kept?",
        blocks: [
          "Conversations, comments and form answers are kept until the clinic or you ask for their deletion. If you delete a message for everyone on the channel and the channel reports it, the text and file of the message are also removed from the conversation in Hospiva. If the clinic has already added a file to your patient record, that copy remains and a deletion request is needed for it.",
        ],
      },
      {
        title: "If the clinic disconnects",
        blocks: [
          "No new messages are received and the access key of the account is deleted. Past conversations remain until their deletion is requested.",
        ],
      },
      { title: "To see, correct or delete your information", blocks: ["The steps are on {deletion}."] },
      { title: "Contact:", blocks: [address] },
    ],
    updated: "Last updated: 2 January 2027",
  },
};
