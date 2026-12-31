import { contact } from "./contact.ts";
import { shared } from "./samples.ts";

export const demo = {
  meta: {
    title: "Hospiva Demo: Kendi Kliniğinizin Akışıyla Görün",
    description: `WhatsApp’tan yazın veya arayın, kliniğinizdeki akışı birlikte konuşalım ve Hospiva’yı canlı gösterelim. ${shared.noRegistration}`,
  },
  heading: { light: "Kendi kliniğinizin", bold: "akışını konuşalım." },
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
  message: {
    heading: "Düğme WhatsApp’ı bu cümleyle açar.",
    text: "Göndermeden önce değiştirebilirsiniz. Kliniğinizin adını ve size uyan bir saati eklerseniz iş hızlanır. Hasta adı, fotoğrafı ya da röntgeni göndermeyin.",
  },
  phoneTitle: shared.phone,
  facts: [
    {
      title: "Saatler",
      text: `${contact.hoursLabel}. Bu saatler dışında yazdığınızı mesai içinde cevaplarız.`,
    },
    { title: "Kiminle konuşursunuz?", text: "Hospiva’yı geliştiren Pixelon ekibiyle." },
  ],
};
