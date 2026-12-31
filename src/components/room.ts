import { roomView } from "@/model/room.ts";
import { clamp } from "@/model/stage.ts";
import { waitingLabel } from "@/model/waiting.ts";
import { create, get, read } from "@/scripts/dom.ts";
import { upright } from "@/scripts/screen.ts";
import { addStage, motion } from "@/scripts/stages.ts";

const photoWidth = 2720;

/** Moves the camera from the dark room into the light of the first phone, driven by the scroll position. */
export function startRoom(act: HTMLElement): void {
  if (!motion) return;
  const { clock, units } = read<{ clock: { from: number; to: number }; units: { hour: string; minute: string } }>(
    act,
    "act",
  );
  const pin = get(act, ".pin");
  const hero = get(act, "[data-hero]");
  const room = get(hero, "[data-room-box]");
  const sophie = get(act, "[data-sophie]");
  const minutes = get(act, "[data-clock]");
  // Stands where the room rests. The style sheet decides that, for the screen with the browser bar shown.
  const probe = create("i", "probe");
  hero.append(probe);
  const [rest, size] = [getComputedStyle(probe), getComputedStyle(room)];

  const set = (node: HTMLElement, values: Record<string, string>) => {
    for (const [name, value] of Object.entries(values)) node.style.setProperty(name, value);
  };

  addStage(() => {
    const box = act.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight) return;
    const height = pin.clientHeight;
    // The width of the room in the layout is a whole number. The middle seat on the floor line keeps its place.
    const unit = room.offsetWidth / photoWidth;
    const off = Number.parseFloat(size.width) / photoWidth - unit;
    const view = roomView({
      progress: clamp(-box.top / (box.height - height)),
      width: pin.clientWidth,
      height,
      rest: { x: Number.parseFloat(rest.left) + 1255 * off, y: Number.parseFloat(rest.top) + 1530 * off },
      unit,
      upright: upright.matches,
      clock,
    });
    set(room, {
      "--tx": `${view.x.toFixed(1)}px`,
      "--ty": `${view.y.toFixed(1)}px`,
      "--s": view.scale.toFixed(4),
      "--door": view.door.toFixed(3),
    });
    set(hero, { "--fade": view.fade.toFixed(3), "--empty": view.empty.toFixed(3) });
    set(sophie, {
      "--portal": view.portal,
      "--come": view.appear.toFixed(3),
      "--glow": view.glow.toFixed(3),
      "--bright": view.brightness.toFixed(3),
      "--zoom": view.zoom.toFixed(3),
      "--say": view.clockShown.toFixed(3),
    });
    hero.classList.toggle("gone", view.roomGone);
    sophie.classList.toggle("gone", view.personGone);
    sophie.classList.toggle("hour", view.minutes >= 60);
    minutes.textContent = waitingLabel(view.minutes, units);
  });
}
