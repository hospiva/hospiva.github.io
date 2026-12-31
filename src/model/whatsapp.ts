import { fill } from "./text.ts";

/** What the visitor has chosen. All parts are optional. */
export interface MessageDetails {
  packageName?: string;
  clinicType?: string;
  teamSize?: string;
  bestTime?: string;
}

/** Keeps the lines in this order, whatever the order of the answers. */
const order = ["packageName", "clinicType", "teamSize", "bestTime"] as const;

/** The base text, then one line for each given detail. */
export function composeMessage(
  base: string,
  details: MessageDetails,
  copy: Record<(typeof order)[number], string>,
): string {
  const lines = order.flatMap((key) => {
    const value = details[key]?.trim();
    return value ? [fill(copy[key], { value })] : [];
  });
  return [base, ...lines].join("\n");
}

export const whatsappLink = (phone: string, text: string): string =>
  `https://wa.me/${phone.replaceAll(/\D/g, "")}?text=${encodeURIComponent(text)}`;
