export type Role = "interpreter" | "manager" | "admin";
export type Visibility = "pool" | "owned" | "hidden";

/** Interpreters see the pool and their own patients, managers and admins see everybody. */
export function visibilityOf(role: Role, viewer: string, owner: string | null): Visibility {
  if (owner === null) return "pool";
  return role === "interpreter" && owner !== viewer ? "hidden" : "owned";
}

interface HolderCopy {
  inPool: string;
  hidden: string;
  interpreters: readonly { name: string; patientOf: string }[];
}

/** The line below a patient: in the pool, whose patient, or not visible for the interpreter. */
export function holderText(visibility: Visibility, owner: string | null, copy: HolderCopy): string {
  if (visibility === "pool") return copy.inPool;
  if (visibility === "hidden") return copy.hidden;
  const interpreter = copy.interpreters.find(({ name }) => name === owner);
  if (!interpreter) throw new Error(`${owner} is no interpreter`);
  return interpreter.patientOf;
}
