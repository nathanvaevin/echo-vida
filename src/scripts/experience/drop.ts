/**
 * Makes a drop (components/Drop.astro) fall to where it sits and land there:
 * it comes in from above the frame, gathers speed, flattens as it meets the surface, and a few
 * beads leap up and drop back. What the surface does next (rings, the picture
 * opening) belongs to the scene that calls this, through `onLand`.
 */
import gsap from 'gsap';

export const DROP_FALL = 0.72;

export function dropTimeline(root: HTMLElement, options: { height: number; onLand?: () => void }) {
  const body = root.querySelector<SVGElement>('[data-drop-body]');
  const beads = Array.from(root.querySelectorAll<HTMLElement>('[data-drop-bead]'));
  const timeline = gsap.timeline();
  if (!body) return timeline;
  const D = DROP_FALL;
  timeline
    .set(root, { autoAlpha: 1 }, 0)
    // Falling: stretched by its own speed, and faster all the way down
    .fromTo(
      body,
      { y: -options.height, scaleX: 0.9, scaleY: 1.16, opacity: 1 },
      // Falling as things do: slowly at first, then all at once
      { y: 0, scaleX: 0.95, scaleY: 1.1, opacity: 1, duration: D, ease: 'power1.in' },
      0,
    )
    // Meeting the surface
    .to(body, { scaleX: 1.9, scaleY: 0.18, opacity: 0, duration: 0.11, ease: 'power1.out' }, D);
  if (options.onLand) timeline.add(options.onLand, D);
  beads.forEach((bead, i) => {
    const side = i % 2 ? 1 : -1;
    const reach = (0.6 + Math.random() * 1.5) * 16 * side;
    const lift = (1.4 + Math.random() * 2.4) * 16;
    const up = 0.2 + Math.random() * 0.1;
    const at = D + 0.02 + i * 0.012;
    timeline
      .fromTo(bead, { x: 0, y: 0, opacity: 0, scale: 0.5 }, { x: reach, duration: up * 2.5, ease: 'none' }, at)
      .to(bead, { opacity: 0.95, scale: 1, duration: 0.05 }, at)
      .to(bead, { y: -lift, duration: up, ease: 'power2.out' }, at)
      .to(bead, { y: 4, duration: up * 1.5, ease: 'power2.in' }, at + up)
      .to(bead, { opacity: 0, duration: 0.12 }, at + up * 2.3);
  });
  timeline.set(root, { autoAlpha: 0 }, '>');
  return timeline;
}

/** Puts a drop away, wherever it had got to. */
export function dropReset(root: HTMLElement) {
  gsap.killTweensOf([root, ...Array.from(root.querySelectorAll('[data-drop-body], [data-drop-bead]'))]);
  gsap.set(root, { autoAlpha: 0 });
}
