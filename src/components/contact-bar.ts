import { contactBar } from "@/model/contact-bar.ts";
import { isOfficeOpen, type OfficeHours } from "@/model/office-hours.ts";
import { all, everyHalfMinute, get, read } from "@/scripts/dom.ts";
import { addStage } from "@/scripts/stages.ts";

export function startContactBar(bar: HTMLElement): void {
  const hours = read<OfficeHours>(bar, "contactBar");
  let officeOpen = false;
  // The buttons of the first act stay in the layout while the act is pinned, although they have faded.
  const buttons = all(document, "[data-primary]").filter((button) => !button.closest(".hero"));
  const seen = new Set<Element>();
  const draw = () => {
    const state = contactBar({
      atStart: scrollY < innerHeight * 0.7,
      primaryButtonsOnScreen: seen.size,
      officeOpen,
    });
    bar.classList.toggle("away", !state.visible);
    bar.classList.toggle("closed", !state.call);
    get(bar, "[data-call]").hidden = !state.call;
    get(bar, "[data-note]").hidden = !state.note;
  };
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) seen.add(target);
      else seen.delete(target);
    }
    draw();
  });
  for (const button of buttons) observer.observe(button);
  addStage(draw);
  everyHalfMinute(() => {
    officeOpen = isOfficeOpen(new Date(), hours);
    draw();
  });
}
