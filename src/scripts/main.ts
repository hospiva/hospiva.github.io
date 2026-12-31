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

const parts = (name: string) => all(document, `[data-${name}]`);

for (const act of parts("act")) startRoom(act);
startLight(document);
for (const header of parts("header")) startHeader(header);
for (const bar of parts("contact-bar")) startContactBar(bar);
startFolds(document);

// What the visitor does in one scene also shows in the others.
const [log] = parts("change-log").map(startChangeLog);
const [access] = parts("access").map(startAccess);
for (const panel of parts("leads"))
  startLeads(panel, {
    assigned: (lead, owner) => {
      log?.("assigned", { name: lead.name, owner });
      access?.assign(lead.id, owner);
    },
    contacted: (lead) => log?.("contacted", { name: lead.name }),
    restarted: () => access?.restart(),
  });
for (const gate of parts("approval")) startApproval(gate, (action, values) => log?.(action, values));

for (const offer of parts("offer")) startOffer(offer);
for (const film of parts("film")) startFilm(film);
for (const board of parts("price-board")) startPriceBoard(board);
for (const calculator of parts("calculator")) startCalculator(calculator);
for (const line of parts("office-now")) startOfficeNow(line);
for (const task of parts("follow-up")) startFollowUp(task);
for (const panel of parts("handover")) startHandover(panel);
for (const questions of parts("questions")) startQuestions(questions);
for (const helper of parts("message-helper")) startMessageHelper(helper);
for (const morning of parts("morning")) startMorning(morning);

startStages();
