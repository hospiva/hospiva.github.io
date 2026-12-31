import { act, type Approval, type ApprovalAction, createApproval, setDiscount } from "@/model/approval.ts";
import { approvalValues, type VisitorChange } from "@/model/change-log.ts";
import { clicked, create, get, read, whenRestored } from "@/scripts/dom.ts";
import { type ApprovalCopy, approvalView } from "./approval-view.ts";

/** The discount that waits for the owner. The door of the room follows the state. */
export function startApproval(
  gate: HTMLElement,
  changed: (change: VisitorChange, values: Record<string, string>) => void,
): void {
  const copy = read<ApprovalCopy>(gate, "approval");
  const actions = get(gate, "[data-actions]");
  let approval = createApproval(copy.start, copy.rules);

  const show = (next: Approval) => {
    approval = next;
    const view = approvalView(approval, copy);
    gate.dataset["state"] = view.status;
    gate.dataset["at"] = view.at;
    const note = get(gate, "[data-note]");
    note.className = `note t-${view.tone}`;
    note.textContent = view.text;
    get(gate, "[data-version]").textContent = view.sheet.version;
    get(gate, "[data-discount]").textContent = view.sheet.discount;
    get(gate, "[data-amount]").textContent = view.sheet.amount;

    const hadFocus = actions.contains(document.activeElement);
    actions.replaceChildren(
      ...view.actions.map(({ action, label }, index) => {
        const button = create("button", index > 0 ? "pbtn alt" : "pbtn", label);
        button.type = "button";
        button.dataset["action"] = action;
        return button;
      }),
    );
    actions.hidden = view.actions.length === 0;
    if (hadFocus)
      (actions.querySelector("button") ?? get(gate, "[data-discounts] :checked")).focus({ preventScroll: true });
  };

  get(gate, "[data-discounts]").addEventListener("change", (event) => {
    if (event.target instanceof HTMLInputElement) show(setDiscount(approval, Number(event.target.value), copy.rules));
  });
  actions.addEventListener("click", (event) => {
    const action = clicked(event, "[data-action]")?.dataset["action"] as ApprovalAction | undefined;
    if (!action) return;
    if (action !== "revise") changed(action, approvalValues(approval, action, copy));
    show(act(approval, action, copy.rules));
  });
  whenRestored(() => {
    const kept = Number(get<HTMLInputElement>(gate, "[data-discounts] :checked").value);
    if (kept !== approval.discount) show(setDiscount(approval, kept, copy.rules));
  });
}
