import type { LogEntry } from "../../model/change-log.ts";
import { offerNumber, people, roles, shared, stages, tenPercent } from "./samples.ts";

const responsible = "sorumlu tercüman";
const stage = "aşama";
const discountApproval = "indirim onayı";
const offerApproval = `{offer}, ${discountApproval}`;

const stageMove: LogEntry = {
  time: "Dün 15:05",
  who: people.elif,
  role: roles.interpreter,
  item: `${people.elena}, ${stage}`,
  from: stages.waitingForXray,
  to: stages.doctorPlan,
};

export const changeLog = {
  title: "İşlem geçmişi",
  text: "Kim, ne zaman, neyi değiştirdi. Bu sayfada yaptıklarınız da buraya düşer",
  /** Continues the sentence where there is room. */
  deleted: ", sayfayı kapatınca silinir",
  homeRows: [
    {
      time: "Dün 16:40",
      who: people.can,
      role: roles.manager,
      item: `${people.giulia}, ${responsible}`,
      from: people.deniz,
      to: people.elif,
    },
    stageMove,
  ] as LogEntry[],
  dataRows: [
    {
      time: "Bugün 10:42",
      who: people.can,
      role: roles.manager,
      item: `${people.lukas}, ${responsible}`,
      from: people.elif,
      to: people.deniz,
    },
    {
      time: "Bugün 09:15",
      who: people.selin,
      role: roles.admin,
      item: "Tercüman indirim sınırı",
      from: tenPercent,
      to: "%8",
    },
    {
      time: "Dün 16:05",
      who: people.can,
      role: roles.manager,
      item: `${offerNumber}, ${discountApproval}`,
      from: shared.waiting,
      to: shared.approved,
    },
    stageMove,
  ] as LogEntry[],
  /** Rows that the visitor causes on the page. */
  visitor: {
    who: "Siz",
    role: roles.manager,
    assigned: { item: `{name}, ${responsible}`, from: shared.pool, to: "{owner}" },
    contacted: { item: `{name}, ${stage}`, from: stages.newLead, to: stages.contacted },
    approve: { item: offerApproval, from: shared.waiting, to: shared.approved },
    reject: { item: offerApproval, from: shared.waiting, to: "Reddedildi" },
    addLine: { item: "{offer}, tutar", from: "{before}", to: "{after}" },
    send: { item: "{offer}, durum", from: "Taslak", to: "Gönderildi" },
  },
};
