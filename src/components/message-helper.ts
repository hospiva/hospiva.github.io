import { composeMessage, type HelperCopy, whatsappLink } from "@/model/whatsapp.ts";
import { get, read, whenRestored } from "@/scripts/dom.ts";

export interface HelperData extends HelperCopy {
  /** The message without a choice. */
  general: string;
  phone: string;
}

/** Two choices write the message. Nothing leaves the page before the visitor sends it. */
export function startMessageHelper(helper: HTMLElement): void {
  const { general, phone, ...copy } = read<HelperData>(helper, "messageHelper");
  const choice = (name: string) => {
    const input = helper.querySelector<HTMLInputElement>(`[name="${name}"]:checked`);
    return input ? Number(input.value) : null;
  };
  const draw = () => {
    const text = composeMessage({ who: choice("who"), wish: choice("wish") }, copy, general);
    const message = get(helper, "[data-text]");
    // Writing the same text again would make a screen reader read it again.
    if (message.textContent !== text) message.textContent = text;
    get<HTMLAnchorElement>(helper, "[data-send]").href = whatsappLink(phone, text);
  };
  helper.addEventListener("change", draw);
  whenRestored(draw);
}
