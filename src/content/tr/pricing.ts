import type { PricePackage } from "../../model/pricing.ts";

/** The packages of the site. While the list is empty, no price is shown and no menu links to the page. */
const packages: PricePackage[] = [];

export const pricing = {
  meta: {
    title: "Fiyatlar | Hospiva",
    description: "Hospiva paketleri ve fiyatları. Kliniğinize uygun paketi görüşmede birlikte belirleyelim.",
  },
  heading: "Fiyatlar",
  packages,
  currency: "TL",
  vatNote: "KDV hariç",
  monthly: "{price} / ay",
  yearly: "{price} / yıl",
  users: "{count} kullanıcı dahil",
  extraUser: "Ek kullanıcı: {price} / ay",
  highlighted: "Önerilen",
  note: "Fiyatlar bilgi içindir. Kesin teklifi görüşmeden sonra yazılı veririz.",
};
