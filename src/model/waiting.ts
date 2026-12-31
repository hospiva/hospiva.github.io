export type Tone = "ok" | "mid" | "late";

/** In time under 15 minutes, late after 60 minutes. */
export function toneOf(minutes: number): Tone {
  if (minutes < 15) return "ok";
  return minutes <= 60 ? "mid" : "late";
}

/** 1 sa 12 dk */
export function waitingLabel(minutes: number, units: { hour: string; minute: string }): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const parts = [];
  if (hours > 0) parts.push(`${hours} ${units.hour}`);
  if (rest > 0 || hours === 0) parts.push(`${rest} ${units.minute}`);
  return parts.join(" ");
}
