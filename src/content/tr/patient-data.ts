import { notes, people, roles, shared } from "./samples.ts";

export const patientData = {
  meta: {
    title: "Hasta Verisi ve Yetkiler | Hospiva",
    description:
      "Tercüman yalnızca kendi hastalarını ve havuzu görür. Değişiklikler kişi, saat, eski ve yeni değerle yazılır. Hesap kapatılırken hastaları devralacak kişi seçilir.",
  },
  heading: ["Kimin hastasını", "kim görür?"],
  picture: "Karanlık bekleme salonunda bir sıra koltuk. Üç koltukta üç hastanın telefonu ışık veriyor.",
  rolesLabel: "Üç rol",
  lead: "Üç rol var. Aşağıdan birini seçin, salona onun gözünden bakın.",
  note: "Örnek veri. Tercüman: Elif Kaya.",
  roles: [
    {
      role: "interpreter",
      name: roles.interpreter,
      text: "Kendi hastalarını ve havuzu görür, havuzu yalnızca okur. İlk teması, takibi, dosyaları ve teklifi yürütür.",
    },
    {
      role: "manager",
      name: roles.manager,
      text: "Bütün hastaları görür. Talebi atar, sınırı aşan indirimi onaylar ya da reddeder, işlem geçmişini okur.",
    },
    {
      role: "admin",
      name: roles.admin,
      text: "Yöneticinin gördüklerini görür. Kullanıcıları, şubeleri, fiyat listesini, indirim sınırını ve aşamaları düzenler.",
    },
  ],
  log: {
    heading: "Değişikliğin yanında isim yazar.",
    text: "İşlem geçmişi kimin, hangi kaydı, ne zaman değiştirdiğini eski ve yeni değeriyle tutar. Uygulamadan silinemez. Süzebilir, CSV olarak indirebilirsiniz.",
    note: notes.fictional,
  },
  handover: {
    heading: "Elif ayrılırsa hastaları kalır.",
    text: "Bir hesabı kapatırken hastaları kimin devralacağını seçmeden ilerleyemezsiniz. Kayıt, dosya, teklif ve geçmiş yerinde durur; sorumlunun adı değişir.",
    title: "Elif Kaya pasife alınıyor. İki hastasını kim devralsın?",
    choiceLabel: "Devralacak kişi",
    from: people.elif,
    choices: [people.deniz, people.can],
    patients: [people.sophie, people.maria],
    confirm: "Devret ve pasife al",
    done: "İki hasta {to} adına geçti. Elif Kaya’nın hesabı pasif.",
    note: notes.sample,
  },
  sessions: {
    heading: "Beş yanlış şifre, 15\u00a0dakika bekleme.",
    texts: [
      "Beş yanlış denemeden sonra hesap 15 dakika kilitlenir. İlk girişte herkes kendi şifresini belirlemek zorundadır.",
      "Doktor ve hasta için ayrı giriş yoktur. Hasta Hospiva’ya girmez, kaydını kliniğiniz tutar.",
    ],
    figure: "15 dk",
  },
  upFront: {
    heading: "İki konuyu baştan söyleyelim.",
    items: [
      {
        title: "Hospiva teşhis koymaz.",
        text: "Röntgen görüntüleyici yakınlaştırır, parlaklığı ve kontrastı ayarlar. Yorum hekiminizindir.",
      },
      {
        title: "Sunucu ve sözleşme bu sayfada yazmıyor.",
        text: "Verinin nerede tutulduğunu, nasıl silineceğini ve sözleşmeyi görüşmede sorun.",
      },
    ],
  },
  closing: {
    heading: "Başka bir şey mi soracaktınız?",
    text: `Yazın ya da arayın. ${shared.noPatientData}`,
  },
};
