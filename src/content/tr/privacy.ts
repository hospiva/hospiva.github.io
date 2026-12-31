import { shared } from "./samples.ts";

export const privacy = {
  meta: {
    title: "Gizlilik | Hospiva",
    description:
      "Bu sitede çerez, ölçüm aracı ve form yok. Barındırma, WhatsApp ve telefon sırasında hangi bilginin görüldüğünü burada okuyun.",
  },
  heading: ["Bu site", "sizi izlemez."],
  picture: "Karanlık bekleme salonunda üç koltukta üç telefon duruyor, ekranları kapalı.",
  factsLabel: "Ne tutulur, ne tutulmaz",
  /** The link to the patient data page stands between the two halves. */
  lead: {
    before: "Aşağıdakiler bu tanıtım sitesi içindir. Hospiva’nın içindeki hasta kayıtlarını",
    after: "sayfasında anlattık.",
  },
  absent: ["Çerez", "Ölçüm", "Form"],
  facts: [
    { title: "Çerez yok.", text: "Tarayıcınıza çerez ya da başka bir kayıt bırakmayız." },
    {
      title: "Ölçüm aracı yok.",
      text: "Ziyaretçi sayan ya da davranış izleyen bir araç kullanmayız. Yazı tipi, görsel ve film dahil her şey bu siteden yüklenir.",
    },
    {
      title: "Form yok.",
      text: "Sitede adınızı, telefonunuzu ya da e-postanızı yazacağınız bir alan bulunmaz.",
    },
    {
      title: "Sayfadaki dakika sizde kalır.",
      text: "Ana sayfadaki bekleme süresi ve işlem listesi açık sekmenizde tutulur, bize gönderilmez. Sayfayı kapatınca silinir.",
    },
    {
      title: "Fiyat hesabı ve mesaj yardımcısı sizde kalır.",
      text: "Yazdığınız tutar ve seçimleriniz açık sekmenizde tutulur, bize gönderilmez.",
    },
    {
      title: "Barındırma kaydı vardır.",
      text: "Site GitHub Pages üzerinde durur. GitHub, siteyi açanların IP adresini güvenlik amacıyla kaydeder.",
    },
    {
      title: "WhatsApp’tan yazarsanız",
      text: "Numaranızı, WhatsApp’ta görünen adınızı ve yazdıklarınızı görürüz. Mesajınız Meta’nın WhatsApp hizmetinden geçer.",
    },
    { title: "Ararsanız", text: "Telefon numaranızı görürüz." },
    { title: "Bu bilgiyle ne yaparız?", text: `Size cevap veririz. ${shared.noPatientData}` },
    { title: "Bu siteyi kim işletir?", text: "Mehmet Fatih Dayan (Pixelon)." },
  ],
  /** Change the date with every edit of this page. */
  updated: { text: "Son güncelleme: {date}", date: "2027-01-01" },
};
