import { startAccess } from "@/components/access.ts";
import { startApproval } from "@/components/approval.ts";
import { startCalculator } from "@/components/calculator.ts";
import { startChangeLog } from "@/components/change-log.ts";
import { startContactBar } from "@/components/contact-bar.ts";
import { startFilm } from "@/components/film.ts";
import { startFollowUp } from "@/components/follow-up.ts";
import { startHandover } from "@/components/handover.ts";
import { startHeader } from "@/components/header.ts";
import { startLeads } from "@/components/leads.ts";
import { startLight } from "@/components/light.ts";
import { startMessageHelper } from "@/components/message-helper.ts";
import { startMorning } from "@/components/morning.ts";
import { startOfficeNow } from "@/components/office-now.ts";
import { startOffer } from "@/components/offer.ts";
import { startPriceBoard } from "@/components/price-board.ts";
import { startQuestions } from "@/components/questions.ts";
import { startRoom } from "@/components/room.ts";
import { startFolds } from "./folds.ts";
import { all } from "./dom.ts";
import { startStages } from "./stages.ts";
import { startTextSize } from "./text-size.ts";

document.documentElement.dataset["started"] = "";

/** Starts one part. When it fails, the error reaches the console and every other part still works. */
function run<Result>(start: () => Result): Result | undefined {
  try {
    return start();
  } catch (error) {
    reportError(error);
    return undefined;
  }
}
const start = <Result>(name: string, part: (node: HTMLElement) => Result): Result | undefined =>
  all(document, `[data-${name}]`).map((node) => run(() => part(node)))[0];

run(startTextSize);
start("act", startRoom);
run(() => startLight(document));
start("header", startHeader);
start("contact-bar", startContactBar);
run(() => startFolds(document));

// What the visitor does in one scene also shows in the others.
const log = start("change-log", startChangeLog);
const access = start("access", startAccess);
start("leads", (panel) =>
  startLeads(panel, {
    assigned: (lead, owner) => {
      log?.("assigned", { name: lead.name, owner });
      access?.assign(lead.id, owner);
    },
    contacted: (lead) => log?.("contacted", { name: lead.name }),
    restarted: () => access?.restart(),
  }),
);
start("approval", (gate) => startApproval(gate, (action, values) => log?.(action, values)));

start("offer", startOffer);
start("film", startFilm);
start("price-board", startPriceBoard);
start("calculator", startCalculator);
start("office-now", startOfficeNow);
start("follow-up", startFollowUp);
start("handover", startHandover);
start("questions", startQuestions);
start("message-helper", startMessageHelper);
start("morning", startMorning);

startStages();
