import type { Cue } from "../../model/cues.ts";

const cues: Cue[] = [
  {
    from: 0.3,
    to: 2.4,
    text: "Salon boş görünüyor.",
    picture: "Mesai bitti. Beş yeşil koltuk, duvarda pembe, kum ve nane rengi üç bant. Işık sönüyor.",
  },
  {
    from: 2.9,
    to: 5.1,
    voice: { lang: "fr", text: "Bonjour, vous avez bien reçu ma radio\u00a0?" },
    text: "Merhaba, röntgenim size ulaştı mı?",
    picture: "Bir koltuktaki telefon yanıyor.",
  },
  {
    from: 5.4,
    to: 7.55,
    voice: { lang: "de", text: "Hallo, was kostet ein Implantat bei Ihnen?" },
    text: "Merhaba, sizde bir implant ne kadar?",
    picture: "Yanındaki telefon da yanıyor.",
  },
  {
    from: 7.8,
    to: 10.1,
    voice: { lang: "ro", text: "Bună seara, pot să vin în martie?" },
    text: "İyi akşamlar, martta gelebilir miyim?",
    picture: "Üç telefon yanıyor. Salonda kimse yok.",
  },
  {
    from: 11,
    to: 14,
    text: "Önce en uzun bekleyen: Sophie, 1 saat 12 dakika.",
    picture: "Kapı açık. Tercüman geri dönüyor, iki telefonun önünden geçip üçüncüde duruyor ve onu eline alıyor.",
  },
  {
    from: 15.7,
    to: 17.9,
    voice: { lang: "fr", text: "Bonsoir Sophie, je vous écoute." },
    text: "İyi akşamlar Sophie, sizi dinliyorum.",
    picture: "Koltuğa oturuyor, telefon kulağında.",
  },
  {
    from: 18.1,
    to: 20,
    text: "Hospiva. Bekleyen hastayı görün.",
    picture: "Işık yeniden açık. Duvardaki boya çizgilerinde 15 dakika ve 1 saat yazıyor.",
  },
];

export const film = {
  label: "Tanıtım filmi, 20 saniye. Metni aşağıda.",
  posterAlt: "Mesai sonrası loş bir bekleme salonu. Üç yeşil koltukta ekranı yanan birer telefon duruyor.",
  play: "Filmi oynat",
  pause: "Filmi durdur",
  unmute: "Sesi aç",
  mute: "Sesi kapat",
  textTitle: "Filmin metni",
  cues,
  /** Index of the cue that fits the poster. */
  posterCue: 3,
  heading: "Altyazıyı tercümanınız yazar. Sırayı Hospiva tutar.",
  /** Follows the first messaging statement in the same paragraph. */
  text: "Hospiva ona sıradaki hastayı ve neden sırada olduğunu gösterir. Filmdeki kişiler kurgudur.",
};
