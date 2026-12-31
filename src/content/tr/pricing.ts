import { type PricePackage, type PriceTerms, withVat, yearlyPrice } from "../../model/pricing.ts";
import { money } from "../../model/text.ts";

/** Change a price here and nowhere else. All amounts are net. */
const terms: PriceTerms = { currency: "TL", vatPercent: 20, monthsPerYear: 10, extraUser: 1200 };
const smallSetup = 15000;
const largeSetup = 30000;

const names = { small: "Tek Klinik", team: "Geniş Ekip", branches: "Çok Şube" };
const oneBranch = "1 şube";
const request = (name: string) =>
  `Merhaba, Hospiva’nın ${name} paketi için bilgi, demo ve yazılı teklif rica ediyorum.`;
const action = (name: string) => `${name} için yazın`;

const small: PricePackage = {
  name: names.small,
  label: null,
  audience: "Tek şubede, en çok üç kişiyle çalışan klinik için.",
  monthly: 4900,
  setupFee: smallSetup,
  users: 3,
  features: {
    branches: oneBranch,
    setup: "Hesabınızı, kullanıcılarınızı ve fiyat listenizi hazırlarız",
    import: "Excel listenizden 500 kayda kadar",
    form: "API hazır, bağlantıyı yazılımcınız yapar",
    training: "2 saat, çevrimiçi",
  },
  action: action(names.small),
  whatsappText: request(names.small),
};
const team: PricePackage = {
  name: names.team,
  label: "Birden çok tercümanınız varsa",
  audience: "Birkaç tercümanın aynı havuzdan çalıştığı klinik için.",
  monthly: 10900,
  setupFee: smallSetup,
  users: 8,
  features: {
    branches: oneBranch,
    setup: "Tek Klinik kurulumuna ek olarak aşamaları kendi işleyişinize göre düzenleriz",
    import: "Excel listenizden 2.000 kayda kadar",
    form: "Bir formun API bağlantısında yazılımcınıza destek veririz",
    training: "4 saat, çevrimiçi",
  },
  action: action(names.team),
  whatsappText: request(names.team),
};
const branches: PricePackage = {
  name: names.branches,
  label: null,
  audience: "Birden çok şubede yurt dışından hasta alan grup için.",
  monthly: 23900,
  setupFee: largeSetup,
  users: 20,
  features: {
    branches: "5 şubeye kadar",
    setup: "Geniş Ekip kurulumuna ek olarak şubelerinizi ve her şubenin ekibini tanımlarız",
    import: "Excel listenizden 5.000 kayda kadar",
    form: "Üç forma kadar API bağlantısında yazılımcınıza destek veririz",
    training: "8 saat, çevrimiçi, şubelere bölünebilir",
  },
  action: action(names.branches),
  whatsappText: `${request(names.branches)} Şube sayımız:`,
};

const net = (amount: number) => `${money(amount, terms.currency)}\u00a0+\u00a0KDV`;
const gross = (amount: number) => `KDV dahil ${money(withVat(amount, terms), terms.currency)}`;
const both = (amount: number) => `${net(amount)} (${gross(amount)})`;
const fourUsers = small.monthly + (4 - small.users) * terms.extraUser;

export const pricing = {
  meta: {
    title: "Fiyatlar ve Paketler | Hospiva",
    description:
      "Diş klinikleri için üç Hospiva paketi: kullanıcı, şube, kurulum, liste aktarımı ve eğitim yan yana. Özelliklerin hepsi her pakette var.",
  },
  heading: "Üç paket, aynı Hospiva.",
  picture: "Sabah ışığında bekleme salonu. Beş mavi koltuk yan yana, hepsi aynı.",
  text: "Özelliklerin hepsi her pakette var. Paketi, kaç kişi çalıştığınız, kaç şubeniz olduğu ve kurulumda bizden ne beklediğiniz belirler.",
  terms,
  packages: [small, team, branches],
  labels: {
    /** The net monthly amount stands alone in large figures, the unit beside it. */
    unit: `${terms.currency} + KDV`,
    perMonth: "/ ay",
    gross: "KDV dahil {price}",
    net: "{price}\u00a0+\u00a0KDV",
    yearly: "Yıllık peşin: {net}",
    yearlyGross: "{gross}, kurulum dahil",
    board: "Paketler yan yana",
    choose: "Hangi paket?",
    users: "{count} kullanıcı",
  },
  featureNames: {
    users: "Kullanıcı",
    branches: "Şube",
    setup: "Kurulum",
    import: "Liste aktarımı",
    form: "Web formu",
    training: "Eğitim",
    setupFee: "Aylık ödemede kurulum",
  },
  /** Stands directly below the packages in the size of the body text. */
  note: "Fiyatlar bilgi içindir. Kesin teklifi görüşmeden sonra yazılı veririz.",
  undecided: "Kararsızsanız bize sorun",
  payment: {
    heading: "Ödemenin iki yolu var.",
    rows: [
      {
        title: "Aylık",
        text: `Taahhüt yok, dilediğiniz ayın sonunda bırakırsınız. Kurulum bir kez ödenir: ${names.small} ve ${names.team}’te ${both(smallSetup)}, ${names.branches}’de ${both(largeSetup)}.`,
      },
      {
        title: "Yıllık peşin",
        text: "On aylık ücret ödersiniz, kurulum için ayrıca ücret almayız. Sözleşme bir yıllıktır, fiyat bu sürede değişmez.",
      },
      {
        title: "Ek kullanıcı",
        text: `Ayda ${both(terms.extraUser)}, yıllık peşin ${both(yearlyPrice(terms.extraUser, terms))}. Doktor ve hasta için kullanıcı gerekmez.`,
      },
      { title: "Destek", text: "Her pakette aynı: {hours}, telefon ve WhatsApp." },
    ],
  },
  between: `İki küçük şubeniz varsa ya da ${branches.users} kullanıcıyı, 5 şubeyi aşıyorsanız yazın; size göre yazılı teklif verelim.`,
  everyPackage: {
    heading: "Her pakette olanlar",
    features: [
      "Bekleme süresi, renkleri ve tercümana atama",
      "Sıradaki iş, takip ve hatırlatma",
      "Diş şemasından teklif ve dört sayfalık PDF",
      "İndirim sınırı ve yönetici onayı",
      "Hasta dosyası, röntgen ve geçmiş aynı kayıtta",
      "Rollere göre görme yetkisi ve işlem geçmişi",
    ],
    note: "Hospiva bilgisayar ekranı için tasarlandı, arayüzü ve teklif PDF’i Türkçedir.",
  },
  questionsHeading: "Fiyat soruları",
  questions: [
    {
      question: "Fiyatlara KDV dahil mi?",
      answer: "İkisini de yazıyoruz. Büyük rakam KDV hariç, altındaki KDV dahil.",
    },
    {
      question: "Sözleşme süresi var mı?",
      answer:
        "Aylık ödemede taahhüt yok, dilediğiniz ayın sonunda bırakırsınız. Yıllık ödemede sözleşme bir yıllıktır ve fiyat bu sürede değişmez.",
    },
    {
      question: "Kimler kullanıcı sayılır?",
      answer: "Hospiva’ya giriş yapan herkes: tercüman, yönetici, admin. Doktor ve hasta için kullanıcı gerekmez.",
    },
    {
      question: "Dört kişiyiz, hangi paket?",
      answer: `${names.small}’e bir kullanıcı eklersiniz: ayda ${net(fourUsers)}, ${gross(fourUsers)}. Sekiz kişide iki paketin tutarı eşitlenir; ${names.team}’te aktarım, eğitim ve form desteği daha geniştir.`,
    },
    {
      question: "Deneme sürümü var mı?",
      answer:
        "Yok. Hospiva her klinik için ayrı kurulur. Önce canlı demo yaparız; aylık ödemede taahhüt de olmadığı için uymazsa bırakırsınız.",
    },
    {
      question: "Kurulum ne kadar sürer?",
      answer: "Listenizin kaç satır ve ne kadar düzenli olduğuna bağlı. Görüşmede konuşur, süreyi teklife yazarız.",
    },
    {
      question: "Ayrılırsak verimiz ne olur?",
      answer:
        "Hangi biçimde ve ne kadar sürede teslim edeceğimizi, sonra nasıl sileceğimizi sözleşmeden önce yazılı veririz.",
    },
    {
      question: "Nasıl öderiz?",
      answer: "Bu sitede ödeme alınmaz. Fatura ve ödeme yolu yazılı teklifte yer alır.",
    },
  ],
  calculator: {
    heading: "Bir hastadan size kalan tutarı yazın.",
    field: "Tutar, TL",
    /** Package that is selected at the beginning. */
    preselected: 1,
    packageQuestion: "Hangi paketle?",
    /** The patients stand out in the sentence. */
    result: {
      before: "Yazdığınız tutarla, {package} paketinin bir yılı KDV dahil",
      patients: "{patients} hastayla",
      after: "karşılanır.",
    },
    note: "Size kaç hasta kazandıracağımızı söyleyemeyiz, hesap sizin rakamınızla yapılır. Yazdığınız tutar bu sayfadan çıkmaz.",
  },
  closing: { heading: "Hangisi size uyar, birlikte bakalım." },
};
