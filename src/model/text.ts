const locale = "tr-TR";

/** Puts values into a text such as "{name} için". Every placeholder needs a value and every value a placeholder. */
export function fill(template: string, values: Record<string, string | number>): string {
  const unused = new Set(Object.keys(values));
  const text = template.replaceAll(/\{(\w+)\}/g, (_, key: string) => {
    const value = values[key];
    if (value === undefined) throw new Error(`No value for {${key}} in "${template}"`);
    unused.delete(key);
    return String(value);
  });
  if (unused.size > 0) throw new Error(`No place for ${[...unused].join(", ")} in "${template}"`);
  return text;
}

/** Splits a text at its places, with the value of the place between the parts. */
export function splitAtPlaces<Value>(template: string, values: Record<string, Value>): (string | Value)[] {
  return template.split(/\{(\w+)\}/).map((part, index) => {
    if (index % 2 === 0) return part;
    const value = values[part];
    if (value === undefined) throw new Error(`No value for {${part}} in "${template}"`);
    return value;
  });
}

export const wholeNumber = (value: number): string => value.toLocaleString(locale);
/** The amount and its currency never part at the end of a line. */
export const money = (amount: number, currency: string): string => `${wholeNumber(amount)}\u00a0${currency}`;
export const euro = (amount: number): string => money(amount, "€");
export const lowerCase = (text: string): string => text.toLocaleLowerCase(locale);

/** 14, 15 ve 26 */
export function joinWords(items: readonly (string | number)[], and: string): string {
  if (items.length < 2) return items.join("");
  return `${items.slice(0, -1).join(", ")} ${and} ${items.at(-1)}`;
}

/** 2026-12-31 as 31 Aralık 2026 */
export const dateLabel = (date: string): string =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
