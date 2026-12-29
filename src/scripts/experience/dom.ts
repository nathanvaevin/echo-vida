/** Small helpers shared by the experience scripts. */
export const $$ = <T extends Element = HTMLElement>(sel: string, scope: ParentNode = document) =>
  Array.from(scope.querySelectorAll<T>(sel));
export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** What a scene needs from the page it runs on. */
export type SceneEnv = {
  /** Adds an event listener that is removed when the page is left. */
  listen: (target: EventTarget, type: string, handler: (event: any) => void, options?: AddEventListenerOptions) => void;
  /** Runs when the page is left. */
  cleanup: (fn: () => void) => void;
  /** Smoothly scrolls the page to a position, in pixels. */
  scrollTo: (y: number, seconds?: number) => void;
};

/** Wraps every word of an element in a span, keeping nested elements such as <em>. */
export function splitWords(el: HTMLElement) {
  const words: HTMLElement[] = [];
  const walk = (node: Node) => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        for (const part of (child.textContent ?? '').split(/(\s+)/)) {
          if (!part) continue;
          if (/^\s+$/.test(part)) {
            frag.append(' ');
            continue;
          }
          const span = document.createElement('span');
          span.className = 'sw';
          span.textContent = part;
          words.push(span);
          frag.append(span);
        }
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        walk(child);
      }
    }
  };
  walk(el);
  return words;
}
