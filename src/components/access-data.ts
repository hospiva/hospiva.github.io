import type { SiteCopy } from "@/content/index.ts";
import { holderText, visibilityOf } from "@/model/access.ts";

export interface AccessData {
  viewer: string;
  seats: { id: string; name: string; owner: string | null }[];
  copy: { inPool: string; hidden: string; interpreters: SiteCopy["interpreters"] };
  /** The page about patient data starts with the interpreter. Elsewhere the change of view plays once. */
  still: boolean;
}

export function accessData(copy: SiteCopy, still: boolean): AccessData {
  const { inPool, hidden, viewer } = copy.home.access;
  return {
    viewer,
    seats: copy.leads.sample.map(({ id, name, owner }) => ({ id, name: name.split(" ")[0] ?? name, owner })),
    copy: { inPool, hidden, interpreters: copy.interpreters },
    still,
  };
}

/** The room as the interpreter sees it: the state of the page before the script runs. */
export const interpreterView = ({ seats, viewer, copy }: AccessData) =>
  seats.map((seat) => {
    const visibility = visibilityOf("interpreter", viewer, seat.owner);
    return { ...seat, unseen: visibility === "hidden", holder: holderText(visibility, seat.owner, copy) };
  });
