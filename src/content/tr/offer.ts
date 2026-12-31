import type { GuideStep, PlanLine, Prices } from "../../model/offer.ts";
import { offerNumber, shared } from "./samples.ts";

const plan: PlanLine[] = [
  { kind: "implant", visit: 1, teeth: [16, 26] },
  { kind: "rootCanal", visit: 1, teeth: [34, 44] },
  { kind: "crown", visit: 2, teeth: [16, 26, 34, 44] },
];
const prices: Prices = { implant: 500, crown: 160, rootCanal: 80, extraction: 40 };
const guideTexts = [
  "16 ve 26 seçili. İmplanta dokunun.",
  "Şimdi 34 ve 44 seçili. Kanal tedavisine dokunun.",
  "Dördü de seçili, 2. geliş. Zirkonyum krona dokunun.",
];

export const offer = {
  plan,
  prices,
  preselected: [14, 15],
  /** Three taps that lead to the sample plan. */
  guide: plan.map((line, index): GuideStep => ({ ...line, text: guideTexts[index] ?? "" })),
  title: "Sophie Martin için teklif",
  number: `${offerNumber}, v1 taslak`,
  total: shared.total,
  regions: { label: "Şemanın görünen bölümü", right: "Sağ arka", front: "Ön", left: "Sol arka" },
  chart: "Diş şeması",
  /** Keyed by the first digit of the tooth number. */
  quarters: { 1: "Üst sağ", 2: "Üst sol", 3: "Alt sol", 4: "Alt sağ" },
  /** From the midline outwards: the second digit of the tooth number, less one. */
  positions: [
    "orta kesici",
    "yan kesici",
    "köpek dişi",
    "birinci küçük azı",
    "ikinci küçük azı",
    "birinci büyük azı",
    "ikinci büyük azı",
    "yirmi yaş dişi",
  ],
  tooth: "Diş {number}, {quarter} {position}",
  selection: {
    one: "Seçili diş: {teeth}",
    many: "Seçili dişler: {teeth}",
    none: "Dişlere dokunun, sonra tedaviyi seçin.",
    tooEarly: "Önce bir dişe dokunun, sonra tedaviyi seçin.",
    clear: "Seçimi temizle",
    and: "ve",
  },
  visitQuestion: "Hangi gelişte?",
  visit: "{visit}. geliş",
  treatments: {
    implant: "İmplant",
    crown: "Zirkonyum kron",
    rootCanal: "Kanal tedavisi",
    extraction: "Diş çekimi",
  },
  lineTeeth: "Diş {teeth}",
  lineAmount: "{count} x {price}",
  removeLine: "{treatment} satırını kaldır",
  noLines: "Teklifte satır yok. Bir dişe dokunup tedavi seçin.",
  extras: [
    { name: "Otel", value: "Pakete dahil" },
    { name: "Transfer", value: "Ücretsiz" },
  ],
  /** The button that opens the lines on a phone. */
  fold: "{lines} kalem, {visits} geliş",
  foldEmpty: "Henüz satır yok",
  note: "Örnek veri, tutarlar kurgudur.",
  /** Follows the note where there is room. */
  screenNote: "Hospiva bugün bilgisayar ekranı için tasarlandı; telefonda şemayı bölge bölge gösteriyoruz.",
};
