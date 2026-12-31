import { ease, mix, part } from "./stage.ts";

/** The photograph of the room is measured in its own pixels. One of them is `unit` pixels on the screen. */
const photo = { width: 2720, height: 1530 };
/** The opening the camera moves into: the screen of the first phone, on upright screens the lit doorway. */
const phoneScreen = { left: 905, top: 889, right: 966, bottom: 1021 };
const doorway = { left: 2117, top: 216, right: 2465, bottom: 1196 };
/** On upright screens the photograph stands this far below the lower edge of the first screen. */
const overhang = 34;

export interface RoomInput {
  /** Progress of the whole act. */
  progress: number;
  width: number;
  height: number;
  /** Height of the screen while the browser bar is shown, so that the picture does not jump when it leaves. */
  steadyHeight: number;
  unit: number;
  upright: boolean;
  clock: { from: number; to: number };
}

/** Everything the first act shows at one scroll position. */
export function roomView({ progress, width, height, steadyHeight, unit, upright, clock }: RoomInput) {
  const open = part(progress, upright ? 0.39 : 0.04, upright ? 0.59 : 0.4);
  const picture = { width: photo.width * unit, height: photo.height * unit };

  const seats = Math.min(width / 2 - 1255 * unit, -760 * unit);
  const door = Math.max(width / 2 - 2290 * unit, width - picture.width);
  const startX = upright ? mix(seats, door, ease(part(progress, 0.03, 0.25))) : (width - picture.width) * 0.7;
  const startY = upright ? steadyHeight - picture.height - overhang : (steadyHeight - picture.height) * 0.8;

  // The opening keeps its shape until its edges have left the screen, so it reads as a move into the light.
  const opening = upright ? doorway : phoneScreen;
  const centre = { x: ((opening.left + opening.right) / 2) * unit, y: ((opening.top + opening.bottom) / 2) * unit };
  const size = { width: (opening.right - opening.left) * unit, height: (opening.bottom - opening.top) * unit };
  const near = upright ? 1.8 : 8;
  const full = Math.max(width / size.width, height / size.height) * 1.12;
  const scale = near ** open;
  const grown = scale * (full / near) ** (open * open);
  const move = ease(Math.min(1, open * 1.25));
  const x = Math.max(mix(startX + centre.x, width / 2, move) - centre.x * scale, width - picture.width * scale);
  const centreY = mix(startY + centre.y, height / 2, move);
  const y = centreY - centre.y * scale;
  const centreX = x + centre.x * scale;
  const half = { width: (size.width * grown) / 2, height: (size.height * grown) / 2 };
  const sides = [
    centreY - half.height,
    width - centreX - half.width,
    height - centreY - half.height,
    centreX - half.width,
  ];
  const radius = (upright ? 1 : 5) * unit * grown;

  return {
    x,
    y,
    scale,
    /** The words of the first screen leave. */
    fade: part(progress, 0.02, upright ? 0.09 : 0.14),
    door: upright ? ease(part(progress, 0.21, 0.34)) : 1,
    /** The line about the empty room, between the seats and the door. */
    empty: upright ? part(progress, 0.09, 0.12) * (1 - part(progress, 0.185, 0.215)) : 0,
    /** Clip path of the person behind the phone. */
    portal:
      open >= 1
        ? "none"
        : `inset(${sides.map((side) => `${side.toFixed(1)}px`).join(" ")} round ${radius.toFixed(1)}px)`,
    appear: part(open, 0, upright ? 0.45 : 0.1),
    // Out of the light the eye adapts: the picture starts overexposed and settles.
    glow: 1 - part(open, 0.45, 0.68),
    brightness: 1 + 7 * (1 - part(open, 0.45, 1)) ** 2.2,
    zoom: ease(part(open, 0.55, 1)),
    clockShown: part(progress, upright ? 0.56 : 0.38, upright ? 0.6 : 0.43),
    minutes: Math.round(mix(clock.from, clock.to, part(progress, upright ? 0.57 : 0.38, 0.84))),
    roomGone: open >= 1,
    personGone: open <= 0,
  };
}
