import type { SiteCopy } from "@/content/index.ts";
import {
  type Approval,
  type ApprovalAction,
  type ApprovalStatus,
  actionsFor,
  approvalText,
  netAmount,
} from "@/model/approval.ts";
import { euro, fill } from "@/model/text.ts";
import type { Tone } from "@/model/waiting.ts";

export type ApprovalCopy = SiteCopy["approval"];

/** Where the offer is: it waits in front of the closed door, or the door is open. */
const looks: Record<ApprovalStatus, { at: "seat" | "door"; tone: Tone }> = {
  waiting: { at: "seat", tone: "mid" },
  dropped: { at: "seat", tone: "mid" },
  rejected: { at: "seat", tone: "late" },
  over: { at: "seat", tone: "late" },
  free: { at: "door", tone: "ok" },
  approved: { at: "door", tone: "ok" },
  sent: { at: "door", tone: "ok" },
};

/** Everything the scene shows, the same for the page and the script. */
export function approvalView(approval: Approval, copy: ApprovalCopy) {
  const labelOf = (action: ApprovalAction) => {
    if (action === "addLine") return fill(copy.actions.addLine, { price: euro(copy.rules.extraLine) });
    if (action === "revise") return fill(copy.actions.revise, { next: approval.version + 1 });
    return copy.actions[action];
  };
  return {
    ...looks[approval.status],
    status: approval.status,
    text: approvalText(approval, copy.rules, copy.states),
    sheet: {
      version: fill(copy.sheet.version, { version: approval.version }),
      discount: fill(copy.sheet.discount, { discount: approval.discount }),
      amount: euro(netAmount(approval)),
    },
    actions: actionsFor(approval).map((action) => ({ action, label: labelOf(action) })),
  };
}
