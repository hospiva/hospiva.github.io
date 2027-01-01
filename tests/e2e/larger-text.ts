import type { Page } from "@playwright/test";

/**
 * Makes every letter larger, as the text size of a phone does. The page first learns the new size and may answer with
 * other sizes, and these are then multiplied. Some phones also enlarge the space between letters, others keep it. Without
 * `letter` the hidden letter of the page stays as it is, as in browsers that enlarge only long texts.
 */
export const enlarge = (page: Page, scale: number, spacing: "grows" | "stays" = "grows", letter = true) =>
  page.evaluate(
    async ([by, stays, seen]) => {
      await document.fonts.ready;
      const frames = async () => {
        for (let count = 0; count < 2; count++) await new Promise((resolve) => requestAnimationFrame(resolve));
      };
      const nodes = [...document.querySelectorAll<HTMLElement>("body, body *")].filter((node) => node.style);
      for (const node of nodes) for (const name of ["font-size", "letter-spacing"]) node.style.removeProperty(name);
      const probe = document.querySelector<HTMLElement>(".text-probe");
      probe?.style.setProperty("font-size", `${seen ? by * 100 : 100}px`, "important");
      await frames();
      const others = nodes.filter((node) => node !== probe);
      const now = others.map((node) => {
        const { fontSize, letterSpacing } = getComputedStyle(node);
        return [Number.parseFloat(fontSize), letterSpacing] as const;
      });
      for (const [index, node] of others.entries()) {
        const [size, space] = now[index]!;
        node.style.setProperty("font-size", `${by * size}px`, "important");
        if (stays) node.style.setProperty("letter-spacing", space, "important");
      }
      await frames();
    },
    [scale, spacing === "stays", letter] as const,
  );

/** Every text of the page that lies on another text or on a foreign button, or that is cut. Also a sideways scroll. */
export const faults = (page: Page) =>
  page.evaluate(() => {
    interface Box {
      left: number;
      right: number;
      top: number;
      bottom: number;
    }
    interface Line extends Box {
      text: string;
      owner: Element;
      node: Text | null;
    }
    const found: string[] = [];
    const held = new Map<Element, string>();
    /** What stands still while the page moves may pass over the texts of the page, so it has a layer of its own. */
    const layerOf = (node: Element | null): string => {
      if (!node) return "page";
      const known = held.get(node);
      if (known) return known;
      const { position } = getComputedStyle(node);
      const layer = position === "fixed" || position === "sticky" ? position : layerOf(node.parentElement);
      held.set(node, layer);
      return layer;
    };
    const frames = new Map<Element, { cutX: boolean; cutY: boolean; rolls: boolean; box: Box } | null>();
    const frameOf = (node: Element) => {
      if (!frames.has(node)) {
        const { overflowX, overflowY } = getComputedStyle(node);
        const cuts = overflowX !== "visible" || overflowY !== "visible";
        frames.set(
          node,
          cuts
            ? {
                cutX: overflowX !== "visible",
                cutY: overflowY !== "visible",
                rolls: [overflowX, overflowY].some((value) => value === "auto" || value === "scroll"),
                box: node.getBoundingClientRect(),
              }
            : null,
        );
      }
      return frames.get(node) ?? null;
    };
    const lines: Line[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    while (walker.nextNode()) {
      const node = walker.currentNode as Text;
      const owner = node.parentElement;
      if (!owner || !node.data.trim() || owner.closest("script, style, template, noscript, .vh, dialog")) continue;
      if (!owner.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      range.selectNodeContents(node);
      for (const box of range.getClientRects()) {
        if (box.width < 2) continue;
        // The letters without the room above and below them: the font is about 1.3 times as high as its size.
        const [middle, half] = [(box.top + box.bottom) / 2, box.height * 0.23];
        const line = { left: box.left, right: box.right, top: middle - half, bottom: middle + half };
        let gone = false;
        let cut = false;
        for (let up: Element | null = owner; up && up !== document.body; up = up.parentElement) {
          const frame = frameOf(up);
          if (!frame) continue;
          const past = {
            x: frame.cutX ? Math.max(frame.box.left - line.left, line.right - frame.box.right) : 0,
            y: frame.cutY ? Math.max(frame.box.top - line.top, line.bottom - frame.box.bottom) : 0,
          };
          if (past.x >= box.width - 1 || past.y >= 2 * half - 1) gone = true;
          else if (!frame.rolls && (past.x > 1.5 || past.y > 1.5)) cut = true;
          if (frame.rolls) break;
        }
        const text = node.data.trim().replaceAll(/\s+/g, " ").slice(0, 28);
        if (gone) continue;
        if (cut) found.push(`"${text}" is cut`);
        lines.push({ ...line, text, owner, node });
      }
    }
    for (const { text, left, right, owner } of lines) {
      let rolls = false;
      for (let up = owner.parentElement; up; up = up.parentElement)
        rolls ||= !!frameOf(up)?.rolls && up !== document.body;
      if (!rolls && (left < -1 || right > innerWidth + 1)) found.push(`"${text}" leaves the window`);
    }
    const buttons = [...document.querySelectorAll(".btn")]
      .filter((button) => button.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
      .map((button): Line => {
        const { left, right, top, bottom } = button.getBoundingClientRect();
        return { left, right, top, bottom, text: `button ${button.textContent?.trim()}`, owner: button, node: null };
      });
    const all = [...lines, ...buttons].toSorted((a, b) => a.top - b.top);
    for (const [index, one] of all.entries())
      for (const other of all.slice(index + 1)) {
        if (other.top > one.bottom) break;
        if (one.node === other.node || one.owner.contains(other.owner) || other.owner.contains(one.owner)) continue;
        if (layerOf(one.owner) !== layerOf(other.owner)) continue;
        const wide = Math.min(one.right, other.right) - Math.max(one.left, other.left);
        const high = Math.min(one.bottom, other.bottom) - Math.max(one.top, other.top);
        if (wide > 1.5 && high > 2)
          found.push(`"${one.text}" and "${other.text}" share ${Math.round(wide)}x${Math.round(high)}px`);
      }
    const beyond = document.documentElement.scrollWidth - innerWidth;
    if (beyond > 0) found.push(`the page is ${beyond}px wider than the window`);
    return [...new Set(found)];
  });

/** Every text of the page with the size of its letters, in the order of the page. `except` is a selector. */
export const drawnSizes = (page: Page, except = "") =>
  page.evaluate(
    (without) => {
      const sizes: { text: string; size: number }[] = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const { parentElement: owner, textContent } = walker.currentNode;
        const text = textContent?.trim().replaceAll(/\s+/g, " ").slice(0, 28);
        if (!text || !owner || owner.closest(`script, style, template, noscript, .text-probe${without}`)) continue;
        sizes.push({ text, size: Math.round(Number.parseFloat(getComputedStyle(owner).fontSize) * 100) / 100 });
      }
      return sizes;
    },
    except && `, ${except}`,
  );
