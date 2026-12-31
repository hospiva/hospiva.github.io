export type Role = "interpreter" | "manager" | "admin";
export type Visibility = "pool" | "owned" | "hidden";

/** Interpreters see the pool and their own patients, managers and admins see everybody. */
export function visibilityOf(role: Role, viewer: string, owner: string | null): Visibility {
  if (owner === null) return "pool";
  return role === "interpreter" && owner !== viewer ? "hidden" : "owned";
}
