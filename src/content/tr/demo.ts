import { shared } from "./samples.ts";

export const demo = {
  meta: {
    title: "Hospiva Demo: Kendi Kliniğinizin Akışıyla Görün",
    description: `WhatsApp’tan yazın veya arayın, kliniğinizdeki akışı birlikte konuşalım ve Hospiva’yı canlı gösterelim. ${shared.noRegistration}`,
  },
  heading: ["Kendi kliniğinizin", "akışını konuşalım."],
  picture:
    "Sabah ışığında bekleme salonu. Bir masanın iki yanında birbirine dönük iki mavi koltuk, masada iki fincan ve açık bir defter.",
  lead: `WhatsApp’tan yazın ya da arayın. ${shared.noRegistration}`,
  office: {
    open: "Şu an mesai saati, arayabilirsiniz.",
    closed: "Şu an mesai dışı. WhatsApp’tan yazın, mesai içinde cevaplayalım.",
  },
  sides: { you: "Siz", us: "Biz" },
  call: {
    heading: "Görüşmede sıra şöyle.",
    steps: [
      {
        title: "Önce siz anlatırsınız.",
        text: "Talep nereden geliyor, kim cevaplıyor, teklif nasıl hazırlanıyor? Bugün neyin aksadığını en iyi siz bilirsiniz.",
      },
      {
        title: "Sonra Hospiva’yı açarız.",
        text: "Anlattığınız akışı örnek verilerle canlı gösteririz: talep, atama, takip, diş şemasından teklif.",
      },
      {
        title: "Kalan süre sorularınızın.",
        text: "Kurulum, yetkiler, hasta verisi, ekibin alışması. Yapmadığı bir şeyi sorarsanız yok deriz.",
      },
    ],
  },
  phoneTitle: shared.phone,
  /** {hours} are the office hours of contact.ts. */
  facts: [
    {
      title: "Saatler",
      text: "{hours}. Bu saatler dışında yazdığınızı mesai içinde cevaplarız.",
    },
    { title: "Kiminle konuşursunuz?", text: "Hospiva’yı geliştiren Pixelon ekibiyle." },
  ],
};
