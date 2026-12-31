import { holderText, type Role, visibilityOf } from "@/model/access.ts";
import { all, clicked, get, press, read } from "@/scripts/dom.ts";
import { motion, whenSeen } from "@/scripts/stages.ts";
import type { AccessData } from "./access-data.ts";

const managerTurn = 900;

/** The room as each role sees it. */
export function startAccess(stage: HTMLElement): { assign: (id: string, owner: string) => void; restart: () => void } {
  const { viewer, seats, copy, still } = read<AccessData>(stage, "access");
  const roles = get(stage, "[data-roles]");
  const room = get(stage, "[data-seats]");
  const start = () => new Map(seats.map(({ id, owner }) => [id, owner]));
  let owners = start();
  let role: Role = "interpreter";
  let touched = false;

  const draw = () => {
    for (const seat of all(room, "[data-seat]")) {
      const owner = owners.get(seat.dataset["seat"] ?? "") ?? null;
      const visibility = visibilityOf(role, viewer, owner);
      seat.classList.toggle("unseen", visibility === "hidden");
      get(seat, "[data-holder]").textContent = holderText(visibility, owner, copy);
    }
    press(all(roles, "button"), (button) => button.dataset["role"] === role);
    stage.dataset["look"] = role;
  };
  const look = (next: Role) => {
    role = next;
    draw();
  };

  roles.addEventListener("click", (event) => {
    const next = clicked(event, "[data-role]")?.dataset["role"] as Role | undefined;
    if (!next) return;
    touched = true;
    look(next);
  });

  // Plays once: the manager sees all three, then the interpreter looks and one light goes out.
  if (motion && !still) {
    look("manager");
    whenSeen(room, { threshold: 0.5 }, () => {
      setTimeout(() => {
        if (!touched) look("interpreter");
      }, managerTurn);
    });
  }

  return {
    assign: (id, owner) => {
      owners.set(id, owner);
      draw();
    },
    restart: () => {
      owners = start();
      draw();
    },
  };
}
