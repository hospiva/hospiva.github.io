import { fill, joinWords, lowerCase } from "./text.ts";

/** Order of treatment. The first treatment of a tooth leads, so it decides the colour. */
const treatments = ["implant", "rootCanal", "crown", "extraction"] as const;
export type Treatment = (typeof treatments)[number];
export type Prices = Record<Treatment, number>;

export interface PlanLine {
  kind: Treatment;
  visit: number;
  teeth: readonly number[];
}
export type LineKey = Pick<PlanLine, "kind" | "visit">;

/** One tap of the guided start: these teeth and this visit are preselected, the treatment is tapped. */
export interface GuideStep extends PlanLine {
  text: string;
}

export interface Offer {
  lines: readonly PlanLine[];
  selection: readonly number[];
  visit: number;
  /** Guided steps that are left. Empty when the visitor works freely. */
  guide: readonly GuideStep[];
  /** The line that the last treatment opened or extended. */
  fresh: LineKey | null;
}

const ascending = (teeth: Iterable<number>): number[] => [...new Set(teeth)].sort((a, b) => a - b);
const isLine =
  (key: LineKey) =>
  (line: PlanLine): boolean =>
    line.kind === key.kind && line.visit === key.visit;

export function createOffer(lines: readonly PlanLine[], selection: readonly number[], visit = 1): Offer {
  return { lines, selection: ascending(selection), visit, guide: [], fresh: null };
}

export function createGuidedOffer(guide: readonly GuideStep[]): Offer {
  const [first] = guide;
  if (!first) throw new Error("The guide needs a step");
  return { ...createOffer([], first.teeth, first.visit), guide };
}

export function toggleTooth(offer: Offer, tooth: number): Offer {
  const selection = offer.selection.includes(tooth)
    ? offer.selection.filter((one) => one !== tooth)
    : ascending([...offer.selection, tooth]);
  return { ...offer, selection, guide: [] };
}

export const clearSelection = (offer: Offer): Offer => ({ ...offer, selection: [], guide: [] });
export const selectVisit = (offer: Offer, visit: number): Offer => ({ ...offer, visit });

/** Gives the treatment to the selected teeth that do not have it yet. Without a selection the offer stays the same object. */
export function applyTreatment(offer: Offer, kind: Treatment): Offer {
  if (offer.selection.length === 0) return offer;
  const key: LineKey = { kind, visit: offer.visit };
  const teeth = offer.selection.filter((tooth) => !treatmentsOf(offer.lines, tooth).includes(kind));
  const current = offer.lines.find(isLine(key));
  const lines =
    teeth.length === 0
      ? offer.lines
      : [
          ...offer.lines.filter((line) => line !== current),
          { ...key, teeth: ascending([...(current?.teeth ?? []), ...teeth]) },
        ].sort((a, b) => treatments.indexOf(a.kind) - treatments.indexOf(b.kind) || a.visit - b.visit);
  const guide = offer.guide[0]?.kind === kind ? offer.guide.slice(1) : [];
  return {
    lines,
    selection: ascending(guide[0]?.teeth ?? []),
    visit: guide[0]?.visit ?? offer.visit,
    guide,
    fresh: teeth.length > 0 ? key : null,
  };
}

export const removeLine = (offer: Offer, key: LineKey): Offer => ({
  ...offer,
  lines: offer.lines.filter((line) => !isLine(key)(line)),
  guide: [],
  fresh: null,
});

export const treatmentsOf = (lines: readonly PlanLine[], tooth: number): Treatment[] =>
  treatments.filter((kind) => lines.some((line) => line.kind === kind && line.teeth.includes(tooth)));

const amountOf = (line: PlanLine, prices: Prices): number => line.teeth.length * prices[line.kind];

export const totalOf = (lines: readonly PlanLine[], prices: Prices): number =>
  lines.reduce((sum, line) => sum + amountOf(line, prices), 0);

/** The lines by visit, with amounts. Visits without a line are left out. */
export function visitsOf(lines: readonly PlanLine[], prices: Prices) {
  return ascending(lines.map((line) => line.visit)).map((visit) => {
    const own = lines.filter((line) => line.visit === visit);
    return {
      visit,
      total: totalOf(own, prices),
      lines: own.map((line) => ({ ...line, amount: amountOf(line, prices) })),
    };
  });
}

/** The button in front of the lines on a phone: 3 kalem, 2 geliş */
export const foldText = (lines: readonly PlanLine[], copy: { fold: string; foldEmpty: string }): string =>
  lines.length === 0
    ? copy.foldEmpty
    : fill(copy.fold, { lines: lines.length, visits: new Set(lines.map((line) => line.visit)).size });

/** The plan as it writes itself. Each frame follows the one before `after` milliseconds. */
export const offerPlay = (plan: readonly PlanLine[]): { after: number; offer: Offer }[] =>
  plan.flatMap((line, index) => {
    const chosen = createOffer(plan.slice(0, index), line.teeth);
    const written = createOffer(plan.slice(0, index + 1), []);
    return [
      { after: index === 0 ? 350 : 420, offer: chosen },
      { after: 620, offer: { ...written, fresh: { kind: line.kind, visit: line.visit } } },
    ];
  });

interface SelectionCopy {
  selection: { one: string; many: string; none: string; and: string };
}

export function selectionText(offer: Offer, { selection }: SelectionCopy): string {
  const [step] = offer.guide;
  if (step) return step.text;
  const { length } = offer.selection;
  if (length === 0) return selection.none;
  return fill(length === 1 ? selection.one : selection.many, { teeth: joinWords(offer.selection, selection.and) });
}

interface ToothCopy {
  tooth: string;
  quarters: Record<number, string>;
  positions: readonly string[];
  treatments: Record<Treatment, string>;
}

/** Diş 16, üst sağ birinci büyük azı, implant */
export function toothName(tooth: number, lines: readonly PlanLine[], copy: ToothCopy): string {
  const quarter = copy.quarters[Math.floor(tooth / 10)];
  const position = copy.positions[(tooth % 10) - 1];
  if (!quarter || !position) throw new Error(`There is no tooth ${tooth}`);
  return [
    fill(copy.tooth, { number: tooth, quarter: lowerCase(quarter), position }),
    ...treatmentsOf(lines, tooth).map((kind) => lowerCase(copy.treatments[kind])),
  ].join(", ");
}
