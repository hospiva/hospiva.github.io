import { euro, fill } from "./text.ts";

export interface ApprovalRules {
  /** Percent an interpreter may give alone. */
  interpreterLimit: number;
  /** Percent nobody may exceed. */
  ceiling: number;
  /** Price of the line that can be added after the approval. */
  extraLine: number;
}
export type ApprovalStatus = "waiting" | "free" | "approved" | "dropped" | "rejected" | "over" | "sent";
export type ApprovalAction = "approve" | "reject" | "addLine" | "send" | "revise";

export interface Approval {
  status: ApprovalStatus;
  discount: number;
  gross: number;
  version: number;
}

const actions: Record<ApprovalStatus, readonly ApprovalAction[]> = {
  waiting: ["approve", "reject"],
  dropped: ["approve", "reject"],
  free: ["send"],
  approved: ["send", "addLine"],
  rejected: [],
  over: [],
  sent: ["revise"],
};

function statusFor(discount: number, rules: ApprovalRules): ApprovalStatus {
  if (discount <= rules.interpreterLimit) return "free";
  return discount <= rules.ceiling ? "waiting" : "over";
}

export const createApproval = (start: { discount: number; gross: number }, rules: ApprovalRules): Approval => ({
  ...start,
  status: statusFor(start.discount, rules),
  version: 1,
});

export const actionsFor = (approval: Approval): readonly ApprovalAction[] => actions[approval.status];
export const netAmount = ({ gross, discount }: Approval): number => Math.round(gross * (1 - discount / 100));

/** A sent version is locked, so a new discount opens the next version. */
export const setDiscount = (approval: Approval, discount: number, rules: ApprovalRules): Approval => ({
  ...approval,
  discount,
  status: statusFor(discount, rules),
  version: approval.version + (approval.status === "sent" ? 1 : 0),
});

export function act(approval: Approval, action: ApprovalAction, rules: ApprovalRules): Approval {
  if (!actionsFor(approval).includes(action)) throw new Error(`Cannot ${action} while ${approval.status}`);
  switch (action) {
    case "approve":
      return { ...approval, status: "approved" };
    case "reject":
      return { ...approval, status: "rejected" };
    case "send":
      return { ...approval, status: "sent" };
    case "addLine":
      return { ...approval, status: "dropped", gross: approval.gross + rules.extraLine };
    case "revise":
      return setDiscount(approval, approval.discount, rules);
  }
}

export function approvalText(approval: Approval, rules: ApprovalRules, states: Record<ApprovalStatus, string>): string {
  const template = states[approval.status];
  switch (approval.status) {
    case "waiting":
    case "free":
      return fill(template, { discount: approval.discount, limit: rules.interpreterLimit });
    case "over":
      return fill(template, { ceiling: rules.ceiling });
    case "dropped":
      return fill(template, { gross: euro(approval.gross) });
    case "sent":
      return fill(template, { version: approval.version });
    default:
      return template;
  }
}
