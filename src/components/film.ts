import { type Cue, cueAt } from "@/model/cues.ts";
import { filmLight } from "@/model/film-light.ts";
import { all, get, read } from "@/scripts/dom.ts";
import { wide } from "@/scripts/screen.ts";
import { addStage, motion, whenSeen } from "@/scripts/stages.ts";
import type { IconName } from "./icons.ts";

export interface FilmData {
  cues: readonly Cue[];
  /** From this second on the picture is plain light. */
  closesAt: number;
  labels: { play: string; pause: string; mute: string; unmute: string };
}

/**
 * Plays the film while it is visible, and on its own only when the visitor has not asked for less motion or data.
 * Nothing is downloaded before the film is near the screen.
 */
export function startFilm(film: HTMLElement): void {
  const { cues, closesAt, labels } = read<FilmData>(film, "film");
  const frame = get(film, "[data-frame]");
  const video = get<HTMLVideoElement>(film, "video");
  const caption = get(film, "[data-caption]");
  const [voice, plate] = [get(caption, "[data-voice]"), get(caption, "[data-plate]")];
  const light = get(film, "[data-light]");
  const play = get<HTMLButtonElement>(film, "[data-play]");
  const sound = get(film, "[data-sound]");
  const header = get(document, "[data-header]");

  const sources = all<HTMLSourceElement>(video, "source");
  const large = matchMedia("(min-width: 640px)");
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  let wanted = motion && connection?.saveData !== true;
  let loaded = false;
  let shown: Cue | undefined;

  // The poster and the button stay, and the button tries again.
  const fail = () => {
    wanted = false;
    loaded = false;
    video.pause();
  };
  for (const source of sources)
    source.addEventListener("error", () => {
      // WebKit also reports the sources that have no address yet.
      if (source.hasAttribute("src") && source === video.lastElementChild) fail();
    });

  const load = () => {
    const size = large.matches ? "desktop" : "mobile";
    const fitting = sources.filter((source) => source.dataset["size"] === size);
    for (const source of fitting) source.src = source.dataset["src"] ?? "";
    video.replaceChildren(...fitting);
    video.preload = "auto";
    video.load();
    loaded = true;
  };
  const start = () => {
    if (!loaded) load();
    video.play().catch((error: unknown) => {
      const { name } = error as DOMException;
      // Pausing or changing the cut while the film loads ends the request and is no problem.
      if (name === "AbortError") return;
      // The browser may refuse to start by itself, for example to save power. The poster and the button stay.
      wanted = false;
      if (name !== "NotAllowedError") throw error;
    });
  };

  const setLabel = (button: HTMLElement, icon: IconName, label: string) => {
    get(button, "use").setAttribute("href", `#i-${icon}`);
    get(button, "span").textContent = label;
  };
  const drawButtons = () => {
    setLabel(play, video.paused ? "play" : "pause", video.paused ? labels.play : labels.pause);
    setLabel(sound, video.muted ? "mute" : "sound", video.muted ? labels.unmute : labels.mute);
  };
  const drawCaption = () => {
    const cue = cueAt(cues, video.currentTime);
    if (cue === shown) return;
    shown = cue;
    caption.hidden = !cue;
    if (!cue) return;
    voice.textContent = cue.voice?.text ?? "";
    voice.lang = cue.voice?.lang ?? "";
    plate.textContent = cue.text;
  };
  const drawLight = () => {
    const box = frame.getBoundingClientRect();
    const left = motion ? (header.clientHeight - box.top) / box.height : 0;
    const view = filmLight({ time: video.currentTime, left, closesAt });
    light.style.opacity = String(view.light);
    film.style.setProperty("--fade", String(view.words));
    film.classList.toggle("ended", view.ended);
  };
  // One pending frame at a time: every start and every seek would otherwise add a loop of its own.
  let pending = 0;
  const followNext = () => {
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(follow);
  };
  const follow = () => {
    drawCaption();
    drawLight();
    if (!video.paused) followNext();
  };

  video.addEventListener("playing", () => {
    film.classList.add("live");
    followNext();
  });
  for (const type of ["play", "pause", "volumechange"]) video.addEventListener(type, drawButtons);
  video.addEventListener("seeked", follow);
  play.addEventListener("click", () => {
    wanted = video.paused;
    if (wanted) start();
    else video.pause();
  });
  get(film, "[data-replay]").addEventListener("click", () => {
    const ended = film.classList.contains("ended");
    video.currentTime = 0;
    wanted = true;
    start();
    if (wide.matches || ended) frame.scrollIntoView({ block: "center" });
    play.focus({ preventScroll: true });
  });
  sound.addEventListener("click", () => {
    video.muted = !video.muted;
  });
  if (motion) addStage(drawLight);

  // A turned phone gets the other cut at the same moment.
  large.addEventListener("change", () => {
    if (!loaded) return;
    const { currentTime, paused } = video;
    load();
    video.addEventListener("loadedmetadata", () => (video.currentTime = currentTime), { once: true });
    if (!paused) start();
  });

  whenSeen(frame, { rootMargin: "100% 0px" }, () => {
    if (wanted && !loaded) load();
  });
  new IntersectionObserver(
    (entries) => {
      if (!entries.at(-1)?.isIntersecting) video.pause();
      else if (wanted && !video.ended) start();
    },
    { threshold: 0.45 },
  ).observe(frame);
}
