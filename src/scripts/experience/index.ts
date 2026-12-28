/**
 * The experience layer: everything that makes the site feel alive.
 *
 *   - smooth scrolling (Lenis) and scroll-driven scenes (GSAP ScrollTrigger)
 *   - the opening sequence and the curtain between pages
 *   - living images (ripple.ts) and the five-dimension sequence (field.ts)
 *   - a cursor that follows the pointer, the boarding pass, the sun's arc
 *
 * All of it is an enhancement. With reduced motion requested, or without
 * JavaScript, none of this runs and every page reads as a plain document.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import type { TransitionBeforePreparationEvent } from 'astro:transitions/client';
import { createField } from './field';
import { destroyRipples, initRipples, startRipples } from './ripple';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const root = document.documentElement;
const motionOK = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const $$ = <T extends Element = HTMLElement>(sel: string, scope: ParentNode = document) =>
  Array.from(scope.querySelectorAll<T>(sel));
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

let lenis: Lenis | undefined;
let context: gsap.Context | undefined;
let cleanups: (() => void)[] = [];
const onTick = (time: number) => lenis?.raf(time * 1000);

/** Registers an event listener that is removed when the page is left. */
function listen<K extends keyof HTMLElementEventMap>(
  target: EventTarget,
  type: K | string,
  handler: (event: any) => void,
  options?: AddEventListenerOptions,
) {
  target.addEventListener(type, handler, options);
  cleanups.push(() => target.removeEventListener(type, handler, options));
}

/* -- Smooth scrolling --------------------------------------------------------- */
function startLenis() {
  lenis = new Lenis({ lerp: 0.1, anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(onTick);
  gsap.ticker.lagSmoothing(0);
}
function stopLenis() {
  gsap.ticker.remove(onTick);
  lenis?.destroy();
  lenis = undefined;
}

/* -- Opening sequence (first page of a visit) --------------------------------- */
function runIntro() {
  const el = document.querySelector<HTMLElement>('[data-intro]');
  if (!el) {
    root.classList.remove('intro-on');
    return;
  }
  try {
    sessionStorage.setItem('echo-intro', '1');
  } catch {
    /* private mode: the sequence simply plays again next time */
  }
  lenis?.stop();
  const arcs = $$<SVGPathElement>('.intro__arc', el);
  arcs.forEach((arc) => {
    const length = arc.getTotalLength();
    gsap.set(arc, { strokeDasharray: length, strokeDashoffset: length });
  });
  const hole = { r: 0 };
  const open = () => {
    startRipples(true);
    document.dispatchEvent(new Event('echo:intro-open'));
  };
  gsap
    .timeline({
      onComplete() {
        root.classList.remove('intro-on');
        el.style.removeProperty('--hole');
        lenis?.start();
      },
    })
    .set(el, { autoAlpha: 1 })
    .from('.intro__dot', { scale: 0, transformOrigin: '50% 50%', duration: 0.7, ease: 'power3.out' }, 0.15)
    .to(arcs, { strokeDashoffset: 0, duration: 0.9, stagger: 0.16, ease: 'power2.out' }, 0.35)
    .from('.intro__word span', { yPercent: 115, duration: 0.9, stagger: 0.035, ease: 'power4.out' }, 0.55)
    .from('.intro__line', { opacity: 0, y: 8, duration: 0.8, ease: 'power2.out' }, 1.05)
    .fromTo(
      '.intro__ring',
      { scale: 0.2, opacity: 0.7 },
      { scale: 1, opacity: 0, duration: 2.2, stagger: 0.28, ease: 'power2.out', immediateRender: false },
      1.5,
    )
    .to('.intro__inner', { opacity: 0, scale: 1.08, duration: 0.7, ease: 'power2.in' }, 2.15)
    .add(open, 2.45)
    .to(
      hole,
      {
        r: 150,
        duration: 1.7,
        ease: 'power3.inOut',
        onUpdate: () => el.style.setProperty('--hole', `${hole.r}vmax`),
      },
      2.3,
    );
}

/* -- Curtain between pages ---------------------------------------------------- */
let covering = false;
const curtain = () => document.querySelector<HTMLElement>('[data-curtain]');

document.addEventListener('astro:before-preparation', (event) => {
  if (!motionOK()) return;
  const e = event as TransitionBeforePreparationEvent;
  const el = curtain();
  if (!el) return;
  const load = e.loader;
  e.loader = async () => {
    covering = true;
    const cover = gsap.fromTo(
      el,
      { yPercent: 100, autoAlpha: 1 },
      { yPercent: 0, duration: 0.7, ease: 'power3.inOut', overwrite: true },
    );
    await Promise.all([load(), cover.then()]);
  };
});

function uncover() {
  const el = curtain();
  if (!el || !covering) return;
  covering = false;
  gsap.set(el, { yPercent: 0, autoAlpha: 1 });
  gsap.to(el, {
    yPercent: -100,
    duration: 0.95,
    delay: 0.12,
    ease: 'power3.inOut',
    overwrite: true,
    onComplete: () => gsap.set(el, { autoAlpha: 0 }),
  });
}

/* -- Cursor ------------------------------------------------------------------- */
function initCursor() {
  const el = document.querySelector<HTMLElement>('[data-cursor]');
  if (!el || !finePointer()) return;
  const label = el.querySelector<HTMLElement>('[data-cursor-text]');
  const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
  const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
  listen(window, 'pointermove', (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    xTo(e.clientX);
    yTo(e.clientY);
    el.classList.add('is-on');
    const target = e.target instanceof Element ? e.target : null;
    const labelled = target?.closest<HTMLElement>('[data-cursor-label]');
    const interactive = target?.closest('a, button, summary, label, input, select, textarea');
    el.classList.toggle('has-label', !!labelled);
    el.classList.toggle('is-link', !labelled && !!interactive);
    if (labelled && label) label.textContent = labelled.dataset.cursorLabel ?? '';
  });
  listen(root, 'pointerleave', () => el.classList.remove('is-on'));
  cleanups.push(() => el.classList.remove('is-on', 'has-label', 'is-link'));
}

/* -- Buttons that lean toward the pointer -------------------------------------- */
function initMagnetic() {
  if (!finePointer()) return;
  for (const el of $$('.btn')) {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'power3' });
    listen(el, 'pointermove', (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.28);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.4);
    });
    listen(el, 'pointerleave', () => {
      xTo(0);
      yTo(0);
    });
  }
}

/* -- Hero: the picture stays behind while the words leave ---------------------- */
function heroScene() {
  const hero = document.querySelector<HTMLElement>('.hero, .phero');
  if (!hero) return;
  const inner = hero.querySelector('.hero__inner, .phero__inner');
  const media = hero.querySelector('.media');
  if (inner) {
    gsap.to(inner, {
      yPercent: -14,
      opacity: 0,
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom 28%', scrub: true },
    });
  }
  if (media) {
    gsap.to(media, {
      yPercent: 16,
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
    });
  }
}

/* -- Photographs that drift a little slower than the page ----------------------- */
function parallax() {
  for (const el of $$('[data-parallax]:not([data-ripple])')) {
    const img = el.querySelector('img');
    if (!img) continue;
    const shift = el.dataset.parallax === 'soft' ? 5 : 8;
    gsap.fromTo(
      img,
      { yPercent: -shift, scale: 1.18 },
      {
        yPercent: shift,
        scale: 1.18,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
  }
}

/* -- Text that comes into focus word by word as it is read --------------------- */
function splitWords(el: HTMLElement) {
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
function scrubText() {
  for (const el of $$('[data-scrub]:not([data-scrub-done])')) {
    el.setAttribute('data-scrub-done', '');
    const words = splitWords(el);
    gsap.fromTo(
      words,
      { opacity: 0.13 },
      {
        opacity: 1,
        ease: 'none',
        stagger: 0.5,
        scrollTrigger: { trigger: el, start: 'top 84%', end: 'bottom 56%', scrub: 0.5 },
      },
    );
  }
}

/* -- A line of words that travels with the scroll ------------------------------ */
function marquees() {
  for (const el of $$('[data-marquee]')) {
    const track = el.querySelector<HTMLElement>('[data-marquee-track]');
    if (!track) continue;
    el.classList.add('is-running');
    const tween = gsap.to(track, { xPercent: -50, ease: 'none', duration: 46, repeat: -1 });
    tween.totalTime(tween.duration() * 50);
    let boost = 0;
    let direction = 1;
    const tick = () => {
      boost *= 0.93;
      tween.timeScale(direction * (1 + boost));
    };
    gsap.ticker.add(tick);
    cleanups.push(() => gsap.ticker.remove(tick));
    ScrollTrigger.create({
      trigger: el,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate(self) {
        const velocity = self.getVelocity();
        direction = velocity < 0 ? -1 : 1;
        boost = Math.max(boost, Math.min(Math.abs(velocity) / 220, 7));
      },
      onToggle: (self) => (self.isActive ? tween.play() : tween.pause()),
    });
  }
}

/* -- The human experience: each word opens as it reaches the middle of the screen */
function experienceScene() {
  for (const item of $$('.exp [data-switch-item]')) {
    ScrollTrigger.create({
      trigger: item,
      start: 'top 58%',
      end: 'bottom 58%',
      onToggle: (self) => {
        if (self.isActive) item.dispatchEvent(new Event('click'));
      },
    });
  }
}

/* -- Lists that arrive one item after another ---------------------------------- */
function staggers() {
  for (const el of $$('[data-stagger]')) {
    const fade = el.dataset.stagger === 'fade';
    gsap.from(el.children, {
      opacity: 0,
      y: fade ? 0 : 32,
      duration: 1.2,
      stagger: 0.09,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 84%', once: true },
    });
  }
}

/* -- The five dimensions: one pinned frame, five ways of arriving -------------- */
const WIPES: Record<string, { from: gsap.TweenVars; to: gsap.TweenVars }> = {
  // Earth rises from below
  earth: { from: { clipPath: 'inset(100% 0% 0% 0%)' }, to: { clipPath: 'inset(0% 0% 0% 0%)' } },
  // Fire spreads from a point at the foot of the frame
  fire: { from: { clipPath: 'circle(0% at 50% 100%)' }, to: { clipPath: 'circle(150% at 50% 100%)' } },
  // Air sweeps across
  air: { from: { clipPath: 'inset(0% 100% 0% 0%)' }, to: { clipPath: 'inset(0% 0% 0% 0%)' } },
  // Silence does not move: it is simply there
  silence: { from: { opacity: 0 }, to: { opacity: 1 } },
};

function dimensionsScene() {
  const section = document.querySelector<HTMLElement>('[data-dims]');
  const stage = section?.querySelector<HTMLElement>('[data-dims-stage]');
  if (!section || !stage) return;
  const slides = $$('[data-dims-slide]', stage);
  const nav = $$<HTMLButtonElement>('[data-dims-go]', stage);
  const canvas = stage.querySelector<HTMLCanvasElement>('[data-dims-field]');
  if (slides.length < 2) return;

  section.classList.add('is-pinned');
  cleanups.push(() => section.classList.remove('is-pinned'));
  const field = canvas ? createField(canvas) : undefined;
  if (field) cleanups.push(field.destroy);

  const HOLD = 0.5;
  const last = slides.length - 1;
  const total = last * (1 + HOLD) + HOLD;
  const state = { p: 0 };
  let active = -1;
  const setActive = (index: number) => {
    if (index === active) return;
    active = index;
    slides.forEach((slide, i) => slide.classList.toggle('is-active', i === index));
    nav.forEach((button, i) => {
      button.classList.toggle('is-active', i === index);
      button.setAttribute('aria-current', String(i === index));
    });
    stage.dataset.dimension = slides[index].dataset.dimsSlide;
  };
  const update = () => {
    field?.setProgress(state.p);
    stage.style.setProperty('--p', String(state.p / last));
    setActive(clamp(Math.floor(state.p + 0.42), 0, last));
  };

  const timeline = gsap.timeline({
    defaults: { ease: 'none' },
    onUpdate: update,
    scrollTrigger: {
      trigger: stage,
      start: 'top top',
      end: () => `+=${Math.round(window.innerHeight * 0.85 * total)}`,
      pin: true,
      scrub: 0.6,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });

  const stops = [0];
  slides.forEach((slide, i) => {
    if (i === 0) return;
    const at = HOLD + (i - 1) * (1 + HOLD);
    const previous = slides[i - 1];
    const wipe = WIPES[slide.dataset.dimsSlide ?? ''] ?? WIPES.earth;
    timeline
      .fromTo(slide, wipe.from, { ...wipe.to, duration: 1 }, at)
      .fromTo(slide.querySelector('.media'), { scale: 1.24 }, { scale: 1, duration: 1 }, at)
      .fromTo(
        previous.querySelector('.dslide__content'),
        { opacity: 1, yPercent: 0 },
        { opacity: 0, yPercent: -5, duration: 0.45, immediateRender: false },
        at,
      )
      .fromTo(state, { p: i - 1 }, { p: i, duration: 1, immediateRender: false }, at);
    stops.push(at + 1 + HOLD * 0.3);
  });
  timeline.to({}, { duration: HOLD });

  nav.forEach((button, i) => {
    listen(button, 'click', () => {
      const trigger = timeline.scrollTrigger;
      if (!trigger) return;
      const y = trigger.start + (trigger.end - trigger.start) * (stops[i] / timeline.duration());
      if (lenis) lenis.scrollTo(y, { duration: 1.8 });
      else window.scrollTo({ top: y });
    });
  });
  setActive(0);
}

/* -- An image that opens out to the full width of the page --------------------- */
function expanders() {
  for (const el of $$('[data-expand]')) {
    const img = el.querySelector('img');
    gsap.fromTo(
      el,
      { clipPath: 'inset(14% 22% 14% 22% round 1.25rem)' },
      {
        clipPath: 'inset(0% 0% 0% 0% round 0rem)',
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 10%', scrub: 0.5 },
      },
    );
    if (img) {
      gsap.fromTo(
        img,
        { scale: 1.4 },
        {
          scale: 1.04,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top 95%', end: 'bottom top', scrub: 0.5 },
        },
      );
    }
  }
}

/* -- Buddha's Airlines: the boarding pass -------------------------------------- */
function passScene() {
  const wrap = document.querySelector<HTMLElement>('[data-pass]');
  const pass = wrap?.querySelector<HTMLElement>('.pass');
  if (!wrap || !pass) return;
  wrap.classList.add('is-driven');
  cleanups.push(() => wrap.classList.remove('is-driven'));

  gsap.fromTo(
    wrap,
    { yPercent: 34, rotation: -9 },
    {
      yPercent: 0,
      rotation: 0,
      ease: 'none',
      scrollTrigger: { trigger: wrap, start: 'top 105%', end: 'top 42%', scrub: 0.7 },
    },
  );

  const arc = pass.querySelector<SVGPathElement>('.pass__arc path');
  const plane = pass.querySelector<SVGCircleElement>('.pass__plane');
  if (arc && plane) {
    const length = arc.getTotalLength();
    const flight = { t: 0 };
    gsap.to(flight, {
      t: 1,
      ease: 'none',
      scrollTrigger: { trigger: wrap, start: 'top 75%', end: 'bottom 30%', scrub: 0.7 },
      onUpdate() {
        const point = arc.getPointAtLength(length * flight.t);
        plane.setAttribute('cx', String(point.x));
        plane.setAttribute('cy', String(point.y));
      },
    });
  }

  if (finePointer()) {
    const rx = gsap.quickTo(pass, 'rotationX', { duration: 0.9, ease: 'power3' });
    const ry = gsap.quickTo(pass, 'rotationY', { duration: 0.9, ease: 'power3' });
    const surface = wrap.closest<HTMLElement>('section') ?? wrap;
    listen(surface, 'pointermove', (e: PointerEvent) => {
      const r = pass.getBoundingClientRect();
      const dx = clamp((e.clientX - (r.left + r.width / 2)) / r.width, -1, 1);
      const dy = clamp((e.clientY - (r.top + r.height / 2)) / r.height, -1, 1);
      ry(dx * 15);
      rx(-dy * 12);
      pass.style.setProperty('--sheen', `${50 + dx * 55}%`);
    });
    listen(surface, 'pointerleave', () => {
      rx(0);
      ry(0);
    });
  }
}

/* -- Split-flap lettering, as on a departures board ----------------------------- */
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const DIGITS = '0123456789';
function flapBoards() {
  for (const el of $$('[data-flap]:not(.is-flap)')) {
    const original = (el.textContent ?? '').trim();
    const sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = original;
    const board = document.createElement('span');
    board.className = 'flap';
    board.setAttribute('aria-hidden', 'true');
    const cells: { el: HTMLElement; char: string; pool: string }[] = [];
    for (const word of original.toUpperCase().split(/\s+/)) {
      const group = document.createElement('span');
      group.className = 'flap__word';
      for (const char of word) {
        const cell = document.createElement('span');
        cell.className = 'flap__c';
        const pool = LETTERS.includes(char) ? LETTERS : DIGITS.includes(char) ? DIGITS : '';
        cell.textContent = pool ? pool[Math.floor(Math.random() * pool.length)] : char;
        group.append(cell);
        cells.push({ el: cell, char, pool });
      }
      board.append(group);
    }
    el.replaceChildren(sr, board);
    el.classList.add('is-flap');

    let timer = 0;
    ScrollTrigger.create({
      trigger: el,
      start: 'top 92%',
      once: true,
      onEnter() {
        let tick = 0;
        timer = window.setInterval(() => {
          tick++;
          let done = true;
          cells.forEach((cell, i) => {
            if (tick >= 9 + i * 1.5) {
              cell.el.textContent = cell.char;
              cell.el.classList.add('is-set');
            } else {
              done = false;
              if (cell.pool) cell.el.textContent = cell.pool[Math.floor(Math.random() * cell.pool.length)];
            }
          });
          if (done) window.clearInterval(timer);
        }, 55);
      },
    });
    cleanups.push(() => window.clearInterval(timer));
  }
}

/* -- Nature's Technology: the sun crosses the sky as the section passes -------- */
const SKY: [number, number, number][] = [
  [198, 120, 116],
  [238, 208, 152],
  [224, 114, 54],
];
function skyScene() {
  const sky = document.querySelector<HTMLElement>('[data-sky]');
  const arc = sky?.querySelector<SVGPathElement>('.nt__arc');
  const sun = sky?.querySelector<SVGGElement>('.nt__sun');
  if (!sky || !arc || !sun) return;
  const glow = sky.querySelector<HTMLElement>('.nt__glow');
  const hours = $$('.nt__hours li', sky);
  sky.classList.add('is-driven');
  cleanups.push(() => sky.classList.remove('is-driven'));

  const length = arc.getTotalLength();
  const day = { t: 0 };
  const render = () => {
    const point = arc.getPointAtLength(length * (0.03 + 0.94 * day.t));
    sun.setAttribute('transform', `translate(${point.x} ${point.y})`);
    if (glow) {
      const half = day.t < 0.5 ? 0 : 1;
      const f = day.t * 2 - half;
      const rgb = SKY[half].map((c, i) => Math.round(mix(c, SKY[half + 1][i], f)));
      glow.style.left = `${(point.x / 1200) * 100}%`;
      glow.style.top = `${(point.y / 330) * 100}%`;
      glow.style.setProperty('--glow', rgb.join(' '));
    }
    const now = Math.round(day.t * (hours.length - 1));
    hours.forEach((hour, i) => hour.classList.toggle('is-now', i === now));
  };
  gsap.to(day, {
    t: 1,
    ease: 'none',
    onUpdate: render,
    scrollTrigger: { trigger: sky, start: 'top 90%', end: 'bottom 5%', scrub: 0.7 },
  });
  render();
}

/* -- Lifecycle ----------------------------------------------------------------- */
function teardown() {
  cleanups.forEach((fn) => fn());
  cleanups = [];
  context?.revert();
  context = undefined;
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
  destroyRipples();
  stopLenis();
}

let refreshTimer = 0;
function watchLayout() {
  let height = document.body.scrollHeight;
  const observer = new ResizeObserver(() => {
    const next = document.body.scrollHeight;
    if (Math.abs(next - height) < 4) return;
    height = next;
    window.clearTimeout(refreshTimer);
    refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 250);
  });
  observer.observe(document.body);
  cleanups.push(() => {
    observer.disconnect();
    window.clearTimeout(refreshTimer);
  });
}

/** Called on every page load, after the base behaviour in app.ts is ready. */
export function initExperience() {
  teardown();
  const intro = root.classList.contains('intro-on');
  if (!motionOK()) {
    root.classList.remove('intro-on');
    const el = curtain();
    if (el) gsap.set(el, { autoAlpha: 0 });
    covering = false;
    return;
  }

  startLenis();
  if (intro) document.querySelector('[data-ripple]')?.setAttribute('data-ripple-wait', '');
  initRipples();

  context = gsap.context(() => {
    heroScene();
    parallax();
    scrubText();
    marquees();
    staggers();
    experienceScene();
    dimensionsScene();
    expanders();
    passScene();
    flapBoards();
    skyScene();
  });
  initCursor();
  initMagnetic();
  watchLayout();

  listen(document, 'echo:menu', (e: CustomEvent<boolean>) => (e.detail ? lenis?.stop() : lenis?.start()));

  if (intro) runIntro();
  uncover();
  void document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

document.addEventListener('astro:before-swap', teardown);
