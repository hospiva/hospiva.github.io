/** Plays the film only while it is visible, and only on its own when the visitor has not asked for less motion or data. */
export function startFilm(film: HTMLElement): void {
  const video = film.querySelector("video");
  const button = film.querySelector("button");
  if (!video || !button) throw new Error("The film needs a video and a button");

  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  let wanted = !matchMedia("(prefers-reduced-motion: reduce)").matches && connection?.saveData !== true;

  const show = () => {
    button.textContent = (video.paused ? button.dataset["play"] : button.dataset["pause"]) ?? "";
    film.toggleAttribute("data-playing", !video.paused);
  };
  // iOS Low Power Mode refuses to start the film: the poster and the button stay.
  const play = () => video.play().catch(() => (wanted = false));

  video.addEventListener("playing", show);
  video.addEventListener("pause", show);
  button.addEventListener("click", () => {
    wanted = video.paused;
    if (wanted) void play();
    else video.pause();
  });
  button.hidden = false;
  new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting && wanted) void play();
      else video.pause();
    },
    { threshold: 0.25 },
  ).observe(film);
}
