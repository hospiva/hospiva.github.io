import type { Cue } from "../../model/cues.ts";
import { firstNames, roles } from "./samples.ts";

const cues: Cue[] = [
  {
    from: 0.5,
    to: 2.5,
    speaker: firstNames.sophie,
    voice: { lang: "fr", text: "Bonjour, vous avez bien reçu ma radio\u00a0?" },
    text: "Merhaba, röntgenim size ulaştı mı?",
  },
  {
    from: 2.55,
    to: 4.75,
    speaker: firstNames.lukas,
    voice: { lang: "de", text: "Hallo, was kostet ein Implantat bei Ihnen?" },
    text: "Merhaba, sizde bir implant ne kadar?",
  },
  {
    from: 5.1,
    to: 7.35,
    speaker: firstNames.maria,
    voice: { lang: "ro", text: "Bună seara, pot să vin în martie?" },
    text: "İyi akşamlar, martta gelebilir miyim?",
  },
  {
    from: 8.65,
    to: 11.55,
    speaker: "Ekranda",
    text: "Önce en uzun bekleyen: Sophie, 1\u00a0saat\u00a012\u00a0dakika.",
  },
  {
    from: 13.6,
    to: 15.85,
    speaker: roles.interpreter,
    voice: { lang: "fr", text: "Bonsoir Sophie, je vous écoute." },
    text: "İyi akşamlar Sophie, sizi dinliyorum.",
  },
];

export const film = {
  label: "Tanıtım filmi, sesi kapalı başlar. Metni aşağıda.",
  posterAlt:
    "Tercüman boş bekleme salonunda oturuyor, telefon kulağında. Arkasındaki koltuklarda iki telefon daha ışık veriyor.",
  play: "Oynat",
  pause: "Durdur",
  replay: "Baştan oynat",
  unmute: "Sesi aç",
  mute: "Sesi kapat",
  textTitle: "Filmin metni",
  cues,
  /** Index of the cue that fits the poster. */
  posterCue: 4,
  /** From this second on the picture is plain light, so the closing line takes over before the file ends. */
  closesAt: 18,
  closing: { text: "Bekleyen hastayı görün.", link: "Listeye bakın" },
  heading: ["Altyazıyı tercümanınız yazar.", "Sırayı Hospiva tutar."],
  /** Follows the first messaging statement where there is room. */
  text: "Hospiva ona sıradaki hastayı ve neden sırada olduğunu gösterir.",
  fictional: "Filmdeki kişiler kurgudur.",
};
