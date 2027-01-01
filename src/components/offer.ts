import type { SiteCopy } from "@/content/index.ts";
import {
  applyTreatment,
  clearSelection,
  createGuidedOffer,
  createOffer,
  foldText,
  type Offer,
  offerPlay,
  type PlanLine,
  removeLine,
  selectionText,
  selectVisit,
  toggleTooth,
  toothName,
  totalOf,
  type Treatment,
  treatmentsOf,
  visitsOf,
} from "@/model/offer.ts";
import { euro, fill } from "@/model/text.ts";
import { all, clicked, copyOf, create, enable, focusOn, get, press, read, whenRestored } from "@/scripts/dom.ts";
import { motion, whenSeen } from "@/scripts/stages.ts";
import { offerLine } from "./offer-line.ts";

export interface OfferData {
  copy: SiteCopy["offer"];
  guided: boolean;
}

/** The offer: choose teeth, choose a treatment, and the total follows. */
export function startOffer(panel: HTMLElement): void {
  const { copy, guided } = read<OfferData>(panel, "offer");
  const chart = get(panel, "[data-chart]");
  const tiles = all(chart, "[data-tooth]");
  const total = get(panel, "[data-total]");
  const message = get(panel, "[data-selection]");
  const clear = get(panel, "[data-clear]");
  const template = get<HTMLTemplateElement>(panel, "[data-line]");
  let offer: Offer = guided ? createGuidedOffer(copy.guide) : createOffer(copy.plan, copy.preselected);

  const markedVisit = () => Number(get<HTMLInputElement>(panel, "[name=visit]:checked").value);

  const lineNode = (line: PlanLine) => {
    const row = copyOf(template);
    const view = offerLine(line, copy);
    const { fresh } = offer;
    row.classList.toggle("new", fresh?.kind === line.kind && fresh.visit === line.visit);
    get(row, ".ic").classList.add(`ic-${line.kind}`);
    get(row, "use").setAttribute("href", `#i-${line.kind}`);
    get(row, "b").textContent = view.name;
    for (const [index, small] of all(row, "small").entries()) small.textContent = index === 0 ? view.teeth : view.count;
    get(row, ".amt").textContent = view.amount;
    const remove = get(row, "[data-remove]");
    remove.setAttribute("aria-label", view.remove);
    remove.addEventListener("click", () => {
      // Safari gives a button no focus on a click, and drawing the lines hands the focus on.
      remove.focus({ preventScroll: true });
      show(removeLine(offer, line));
    });
    return row;
  };

  const drawLines = () => {
    const sum = euro(totalOf(offer.lines, copy.prices));
    if (total.textContent !== sum) {
      total.textContent = sum;
      total.classList.add("bump");
      for (const animation of total.getAnimations()) {
        animation.cancel();
        animation.play();
      }
    }
    const nodes = visitsOf(offer.lines, copy.prices).flatMap(({ visit, total: amount, lines }) => [
      create(
        "div",
        `visit-head v-${visit}`,
        create("span", "", fill(copy.visit, { visit })),
        create("span", "", euro(amount)),
      ),
      ...lines.map(lineNode),
    ]);
    const list = get(panel, "[data-lines]");
    const removers = () => all(list, "[data-remove]");
    const focused = removers().findIndex((button) => button === document.activeElement);
    list.replaceChildren(...(nodes.length > 0 ? nodes : [create("p", "no-lines", copy.noLines)]));
    if (focused >= 0) focusOn(removers()[focused] ?? removers().at(-1) ?? get(list, ".no-lines"));
    get(panel, "[data-fold-text]").textContent = foldText(offer.lines, copy);
  };

  const drawChoice = () => {
    for (const tile of tiles) {
      const tooth = Number(tile.dataset["tooth"]);
      const kinds = treatmentsOf(offer.lines, tooth);
      for (const kind of Object.keys(copy.treatments) as Treatment[])
        tile.classList.toggle(`has-${kind}`, kinds.includes(kind));
      tile.setAttribute("aria-label", toothName(tooth, offer.lines, copy));
    }
    press(tiles, (tile) => offer.selection.includes(Number(tile.dataset["tooth"])));
    message.textContent = selectionText(offer, copy);
    clear.hidden = offer.selection.length === 0;
    for (const input of all<HTMLInputElement>(panel, "[name=visit]"))
      input.checked = Number(input.value) === offer.visit;
    for (const button of all(panel, "[data-treatment]"))
      button.classList.toggle("next", button.dataset["treatment"] === offer.guide[0]?.kind);
  };

  const show = (next: Offer) => {
    const { lines } = offer;
    offer = next;
    drawChoice();
    if (lines !== next.lines) drawLines();
  };

  chart.addEventListener("click", (event) => {
    const tile = clicked(event, "[data-tooth]");
    if (tile) show(toggleTooth(offer, Number(tile.dataset["tooth"])));
  });
  clear.addEventListener("click", () => {
    show(clearSelection(offer));
    tiles.find((tile) => tile.offsetParent)?.focus({ preventScroll: true });
  });
  get(panel, "[data-views]").addEventListener("click", (event) => {
    const view = clicked(event, "button")?.dataset["view"];
    if (!view) return;
    chart.dataset["view"] = view;
    press(all(panel, "[data-views] button"), (button) => button.dataset["view"] === view);
  });
  panel.addEventListener("change", (event) => {
    if (event.target instanceof HTMLInputElement) show(selectVisit(offer, Number(event.target.value)));
  });
  get(panel, ".treats").addEventListener("click", (event) => {
    const kind = clicked(event, "[data-treatment]")?.dataset["treatment"] as Treatment | undefined;
    if (!kind) return;
    if (offer.selection.length === 0) message.textContent = copy.selection.tooEarly;
    else show(applyTreatment(offer, kind));
  });

  drawChoice();
  drawLines();
  enable(panel);
  whenRestored(() => {
    if (markedVisit() !== offer.visit) show(selectVisit(offer, markedVisit()));
  });
  if (motion && !guided) playOnce();

  /** The plan writes itself when the chart comes into view. Any touch ends the play with the finished plan. */
  function playOnce() {
    const frames = offerPlay(copy.plan);
    const empty = createOffer([], []);
    const spoken = [total, message];
    let timer = 0;
    let state: "waiting" | "playing" | "over" = "waiting";
    const speak = () => {
      for (const node of spoken) node.setAttribute("aria-live", "polite");
    };
    // The visit that is marked stays, also when the browser has only just marked it.
    const write = (written: Offer) => show(selectVisit(written, markedVisit()));
    const next = (index: number) => {
      const frame = frames[index];
      if (!frame) {
        state = "over";
        // A moment later, so that the last written line is not announced.
        window.setTimeout(speak, 100);
        return;
      }
      timer = window.setTimeout(() => {
        write(frame.offer);
        next(index + 1);
      }, frame.after);
    };
    const finish = () => {
      if (state === "over") return;
      clearTimeout(timer);
      state = "over";
      speak();
      write(createOffer(copy.plan, []));
    };
    // A screen reader hears what the visitor does, not what the plan writes by itself.
    for (const node of spoken) node.setAttribute("aria-live", "off");
    // The lines stay in place between the press and the click, however long the press takes, otherwise the click would
    // find nothing. Also the window can end a press, for example when it loses the focus.
    let held = false;
    const hold = () => {
      held = true;
      clearTimeout(timer);
      speak();
    };
    const release = () => {
      if (!held || state === "over") return;
      clearTimeout(timer);
      timer = window.setTimeout(finish, 300);
    };
    for (const type of ["pointerdown", "keydown"]) panel.addEventListener(type, hold, { capture: true });
    for (const type of ["pointerup", "pointercancel", "keyup", "contextmenu", "blur"])
      window.addEventListener(type, release);
    panel.addEventListener("click", finish, { capture: true });
    whenSeen(panel, { rootMargin: "50% 0px" }, () => {
      if (state === "waiting") write(empty);
    });
    whenSeen(get(panel, ".chart-box"), { threshold: 0.3 }, () => {
      if (state !== "waiting") return;
      state = "playing";
      write(empty);
      next(0);
    });
  }
}
