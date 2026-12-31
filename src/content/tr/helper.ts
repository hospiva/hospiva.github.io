/** The message helper: two questions, and the message is ready. */
export const helper = {
  heading: "Ne yazacağınızı düşünmeyin.",
  text: "İki seçim yapın, mesajınızı biz yazalım.",
  /** Follows where there is room. */
  editable: "Göndermeden önce değiştirebilirsiniz.",
  /** Opens a message that only says what is wished. */
  opening: "Merhaba, Hospiva için yazıyorum.",
  label: "Mesajınız",
  who: {
    question: "Hospiva’yı kim kullanacak?",
    answers: [
      {
        label: "Tek şube, 3 kişiye kadar",
        sentence: "Merhaba, Hospiva’yı tek şubede en çok 3 kişi kullanacağız.",
      },
      {
        label: "Tek şube, 4 kişi ve üzeri",
        sentence: "Merhaba, Hospiva’yı tek şubede 4 veya daha fazla kişi kullanacağız.",
      },
      { label: "Birden çok şube", sentence: "Merhaba, Hospiva’yı birden çok şubede kullanacağız." },
    ],
  },
  wish: {
    question: "Önce ne istersiniz?",
    answers: [
      { label: "Canlı demo", sentence: "Önce canlı demo görmek istiyoruz." },
      { label: "Yazılı teklif", sentence: "Bize uyan paket için yazılı teklif rica ediyoruz." },
      {
        label: "Telefon görüşmesi",
        sentence: "Telefonla görüşmek istiyoruz, size uyan saati yazar mısınız?",
      },
    ],
  },
  open: "Mesajı WhatsApp’ta açın",
  note: "Seçimleriniz bu sayfada kalır. Mesaj, siz gönderince bize ulaşır. Hasta bilgisi eklemeyin.",
};
