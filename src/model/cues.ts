export interface Cue {
  /** Seconds. The cue is shown from `from` until just before `to`. */
  from: number;
  to: number;
  /** The spoken sentence in its own language. */
  voice?: { lang: string; text: string };
  text: string;
  /** What the picture shows, for the text version. */
  picture: string;
}

export const cueAt = (cues: readonly Cue[], time: number): Cue | undefined =>
  cues.find((cue) => time >= cue.from && time < cue.to);
