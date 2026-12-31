import { type Cue, cueAt } from "@/model/cues.ts";

export interface FilmData {
  cues: readonly Cue[];
  labels: { play: string; pause: string; mute: string; unmute: string };
}

/**
 * Plays the film while it is visible, and on its own only when the visitor has not asked for less motion or data.
 * Nothing is downloaded before the film is near the screen. Without footage only the text version is set up.
 */
export function startFilm(film: HTMLElement): void {
  const { cues, labels } = JSON.parse(film.dataset["film"] ?? "") as FilmData;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) for (const details of film.querySelectorAll("details")) details.open = true;

  const video = film.querySelector("video");
  if (!video) return;
  const play = film.querySelector<HTMLButtonElement>("[data-play]");
  const caption = film.querySelector<HTMLElement>("[data-caption]");
  const voice = film.querySelector<HTMLElement>("[data-voice]");
  const text = film.querySelector<HTMLElement>("[data-text]");
  if (!play || !caption || !voice || !text) throw new Error("The film needs a play button and a caption");
  const sound = film.querySelector<HTMLButtonElement>("[data-sound]");

  const sources = [...video.querySelectorAll("source")];
  const wide = matchMedia("(min-width: 640px)");
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  let wanted = !reduced && connection?.saveData !== true;
  let loaded = false;

  const load = () => {
    const size = wide.matches ? "desktop" : "mobile";
    const fitting = sources.filter((source) => source.dataset["size"] === size);
    for (const source of fitting) source.src = source.dataset["src"] ?? "";
    video.replaceChildren(...fitting);
    video.load();
    loaded = true;
  };
  const start = () => {
    if (!loaded) load();
    video.play().catch((error: unknown) => {
      // Pausing or changing the cut while the film loads ends the request and is no problem.
      if (error instanceof DOMException && error.name === "AbortError") return;
      // The browser refuses, for example in Low Power Mode: the poster and the button stay.
      wanted = false;
      video.pause();
      showButtons();
    });
  };

  const showButtons = () => {
    play.textContent = video.paused ? labels.play : labels.pause;
    if (sound) sound.textContent = video.muted ? labels.unmute : labels.mute;
  };
  const showCaption = () => {
    const cue = cueAt(cues, video.currentTime);
    caption.hidden = !cue;
    if (!cue || text.textContent === cue.text) return;
    text.textContent = cue.text;
    voice.textContent = cue.voice?.text ?? "";
    voice.lang = cue.voice?.lang ?? "";
  };
  const follow = () => {
    showCaption();
    if (!video.paused) requestAnimationFrame(follow);
  };

  video.addEventListener("playing", () => {
    film.toggleAttribute("data-started", true);
    requestAnimationFrame(follow);
  });
  video.addEventListener("seeked", showCaption);
  for (const type of ["play", "pause", "volumechange"]) video.addEventListener(type, showButtons);
  play.addEventListener("click", () => {
    wanted = video.paused;
    if (wanted) start();
    else video.pause();
  });
  sound?.addEventListener("click", () => (video.muted = !video.muted));
  play.hidden = false;
  if (sound) sound.hidden = false;

  // A turned phone gets the other cut at the same moment.
  wide.addEventListener("change", () => {
    if (!loaded) return;
    const { currentTime, paused } = video;
    load();
    video.addEventListener("loadedmetadata", () => (video.currentTime = currentTime), { once: true });
    if (!paused) start();
  });

  new IntersectionObserver(
    ([entry], observer) => {
      if (!entry?.isIntersecting || !wanted) return;
      observer.disconnect();
      if (loaded) return;
      video.preload = "auto";
      load();
    },
    { rootMargin: "300px" },
  ).observe(film);
  new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting && wanted) start();
      else video.pause();
    },
    { threshold: 0.25 },
  ).observe(video);
}
