import type { ApprovalRules } from "../../model/approval.ts";
import { offerNumber } from "./samples.ts";

/** Percentages and euros of the example clinic. */
const rules: ApprovalRules = { interpreterLimit: 8, ceiling: 20, extraLine: 160 };

export const approval = {
  rules,
  start: { discount: 10, gross: 1800 },
  discounts: [5, 10, 25],
  offerVersion: `${offerNumber} v{version}`,
  /** The sheet on the door shows the offer as the interpreter wrote it. */
  sheet: { version: "v{version}", discount: "%{discount} indirim" },
  waitingLabel: "Onayınızı bekliyor",
  question: "Elif’in yazdığı indirim",
  states: {
    waiting: "Elif’in sınırını aşıyor (%{discount}, sınır %{limit}). Teklif sizi bekliyor.",
    free: "Elif’in sınırı içinde (%{discount}, sınır %{limit}). Teklif sizi beklemez.",
    approved: "İndirim onaylandı. Tutar değişmediği sürece teklif çıkabilir.",
    dropped: "Tutar {gross} oldu, onay düştü. Teklif yeniden sizi bekliyor.",
    rejected: "Reddettiniz. Neden yazılır, teklif Elif’e döner.",
    over: "%{ceiling}’nin üstü kabul edilmez. Bu tavanı da siz koyarsınız.",
    sent: "v{version} kilitlendi. Değişiklik için yeni sürüm açılır.",
  },
  actions: {
    approve: "Onayla",
    reject: "Reddet",
    addLine: "Kron ekle, {price}",
    send: "Gönderildi olarak işaretle",
    revise: "Revize et, v{next}",
  },
  rulesTitle: "Onaydan sonra ne olur?",
  approvalDrops: "Onaydan sonra tutar değişirse onay düşer, yeniden istenir.",
  lockedVersion: "Gönderilen sürüm kilitlenir. Değişiklik yeni sürümde yapılır, eskisi olduğu gibi kalır.",
  note: "Örnek veri. Sınırlar kliniğinize göre ayarlanır.",
};
