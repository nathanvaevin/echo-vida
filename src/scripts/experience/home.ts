/**
 * Scenes that belong to the homepage, in the order they are met:
 *
 *   settle    the invitation: words scattered like noise come to rest
 *   shuttle   "How do we become simple?": seven words leave from under the
 *             photograph one after another, and the photograph follows them
 *   elements  the five dimensions, held in place and scrolled through
 *   path      a line drawn past four ways in
 *   day       Nature's Technology: the sun crosses the sky, then the stars
 *
 * Each is safe to call on pages where its markup is absent. They are called
 * inside a gsap.context(), so tweens and scroll triggers are reverted when
 * the page is left; anything else is handed to `env.cleanup`.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $$, clamp, mix, splitWords, type SceneEnv } from './dom';
import { createField } from './field';
import { rippleDrop } from './ripple';
import { createStars } from './stars';

/* -- The invitation ------------------------------------------------------------ */
function settle() {
  for (const el of $$('[data-settle]:not([data-settle-done])')) {
    el.setAttribute('data-settle-done', '');
    const words = splitWords(el);
    const random = gsap.utils.random;
    gsap.fromTo(
      words,
      {
        opacity: 0,
        filter: 'blur(10px)',
        x: () => random(-54, 54),
        y: () => random(-38, 38),
        rotation: () => random(-11, 11),
      },
      {
        opacity: 1,
        filter: 'blur(0px)',
        x: 0,
        y: 0,
        rotation: 0,
        ease: 'power2.out',
        duration: 1,
        stagger: 0.085,
        scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 26%', scrub: 0.8 },
      },
    );
  }
  const echo = document.querySelector<HTMLElement>('[data-invite-echo]');
  if (echo) {
    gsap.fromTo(
      echo.children,
      { scale: 0.25, opacity: 0 },
      {
        scale: 1,
        opacity: 1,
        ease: 'none',
        stagger: 0.18,
        scrollTrigger: { trigger: echo.parentElement, start: 'top 60%', end: 'bottom 70%', scrub: 1 },
      },
    );
  }
}

/* -- How do we become simple? ---------------------------------------------------- */
function shuttle(env: SceneEnv) {
  const section = document.querySelector<HTMLElement>('[data-simple]');
  const rail = section?.querySelector<HTMLElement>('[data-shuttle]');
  const frame = section?.querySelector<HTMLElement>('[data-simple-frame]');
  if (!section || !rail || !frame) return;
  const cars = $$('[data-shuttle-car]', rail);
  const shots = $$('[data-simple-shot]', section);
  const insets = $$('[data-simple-inset]', section);
  if (!cars.length) return;

  rail.classList.add('is-running');
  env.cleanup(() => {
    rail.classList.remove('is-running');
    cars.forEach((car) => car.classList.remove('is-active', 'is-parked'));
    shots.forEach((el) => el.classList.remove('is-active'));
    insets.forEach((el) => el.classList.remove('is-active'));
  });

  const parts = cars.map((car) => ({
    car,
    id: car.dataset.shuttleCar ?? '',
    button: car.querySelector<HTMLButtonElement>('button')!,
    word: car.querySelector<HTMLElement>('.shuttle__word')!,
    pod: car.querySelector<HTMLElement>('.shuttle__pod')!,
  }));

  const DWELL = 5.4;
  let rem = 16;
  let width = 0;
  let hidden = 0;
  let onDeck: number | null = null;
  let active = -1;

  const measure = () => {
    rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const r = rail.getBoundingClientRect();
    const f = frame.getBoundingClientRect();
    width = r.width;
    const beside = f.right <= r.left + 1;
    const gap = r.left - f.right;
    // Shuttles wait under the photograph when it sits beside the rail,
    // otherwise just beyond the edge of the screen.
    hidden = beside ? -(gap + 5.5 * rem) : -(r.left + 5 * rem);
    // The next one out waits in the gap between photograph and text, if there is room
    onDeck = beside && gap > 5 * rem ? -gap + 0.5 * rem : null;
    rail.style.setProperty('--back', `${beside ? gap + rem : r.left}px`);
  };
  const POD = () => 3.6 * rem;
  const DOT = () => 0.7 * rem;
  const parked = (i: number) => width - DOT() - i * 1.55 * rem;

  const place = (i: number, animate: boolean) => {
    const { car, button, word, pod } = parts[i];
    const state = i === active ? 'active' : i < active ? 'parked' : 'waiting';
    car.classList.toggle('is-active', state === 'active');
    car.classList.toggle('is-parked', state === 'parked');
    button.tabIndex = state === 'waiting' ? -1 : 0;
    const d = animate ? 1 : 0;
    if (state === 'active') {
      gsap.to(car, { x: 0, duration: 2 * d, ease: 'power3.out', overwrite: true });
      gsap.to(pod, { width: POD(), duration: 1.2 * d, ease: 'power3.out', overwrite: true });
      gsap.to(word, { yPercent: 0, duration: 1.4 * d, delay: 1.05 * d, ease: 'power4.out', overwrite: true });
    } else if (state === 'parked') {
      gsap.to(word, { yPercent: 118, duration: 0.6 * d, ease: 'power2.in', overwrite: true });
      gsap.to(car, { x: parked(i), duration: 1.8 * d, delay: 0.3 * d, ease: 'power2.inOut', overwrite: true });
      gsap.to(pod, { width: DOT(), duration: 1.2 * d, delay: 0.5 * d, ease: 'power2.inOut', overwrite: true });
    } else {
      const next = i === active + 1 && onDeck !== null;
      gsap.to(word, { yPercent: 118, duration: 0.4 * d, overwrite: true });
      gsap.to(car, {
        x: next ? onDeck! : hidden,
        duration: 1.4 * d,
        delay: next ? 0.9 * d : 0,
        ease: 'power2.inOut',
        overwrite: true,
      });
      gsap.to(pod, { width: POD(), duration: 0.6 * d, overwrite: true });
    }
  };

  const show = (id: string | null) => {
    shots.forEach((el) => el.classList.toggle('is-active', el.dataset.simpleShot === id));
    insets.forEach((el) => el.classList.toggle('is-active', el.dataset.simpleInset === id));
  };

  const go = (i: number, animate = true) => {
    active = i;
    parts.forEach((_, k) => place(k, animate));
    show(i >= 0 ? parts[i].id : null);
  };

  let timer: gsap.core.Tween | undefined;
  let running = false;
  const queue = (seconds = DWELL) => {
    timer?.kill();
    if (running) timer = gsap.delayedCall(seconds, next);
  };
  const next = () => {
    if (active < parts.length - 1) {
      go(active + 1);
      queue();
      return;
    }
    // The last word has been said: the whole train leaves, and it begins again
    gsap.to(parts[active].word, { yPercent: 118, duration: 0.6, ease: 'power2.in', overwrite: true });
    gsap.to(
      parts.map((p) => p.car),
      {
        x: () => width + 6 * rem,
        duration: 1.5,
        ease: 'power2.in',
        stagger: { each: 0.07, from: 'end' },
        overwrite: true,
        onComplete() {
          active = -1;
          parts.forEach((p) => {
            p.car.classList.remove('is-active', 'is-parked');
            gsap.set(p.car, { x: hidden });
            gsap.set(p.pod, { width: POD() });
          });
          queue(0.3);
        },
      },
    );
  };

  parts.forEach((part, i) => {
    env.listen(part.button, 'click', () => {
      if (i > active) return;
      go(i);
      queue(DWELL * 1.6);
    });
  });

  measure();
  parts.forEach((p) => {
    gsap.set(p.car, { x: hidden });
    gsap.set(p.word, { yPercent: 118 });
  });

  ScrollTrigger.create({
    trigger: rail,
    start: 'top 92%',
    end: 'bottom 8%',
    onToggle(self) {
      running = self.isActive;
      if (running) queue(active < 0 ? 0.4 : DWELL * 0.6);
      else timer?.kill();
    },
  });

  let resizeTimer = 0;
  const resizer = new ResizeObserver(() => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      measure();
      parts.forEach((_, k) => place(k, false));
    }, 150);
  });
  resizer.observe(rail);
  env.cleanup(() => {
    resizer.disconnect();
    window.clearTimeout(resizeTimer);
    timer?.kill();
    gsap.killTweensOf(parts.flatMap((p) => [p.car, p.word, p.pod]));
  });
}

/* -- The five dimensions --------------------------------------------------------- */
type Arrival = {
  /** How the frame is taken over. */
  from: gsap.TweenVars;
  to: gsap.TweenVars;
  /** How the picture it arrives through gives way to the place itself. */
  leadIn?: gsap.TweenVars;
  leadOut?: gsap.TweenVars;
  destFrom?: gsap.TweenVars;
};
const ARRIVALS: Record<string, Arrival> = {
  // A gust crosses the frame, flowers leaning in it, and clears to the view
  air: {
    from: { clipPath: 'polygon(0% 0%, 0% 0%, -22% 100%, 0% 100%)' },
    to: { clipPath: 'polygon(0% 0%, 124% 0%, 100% 100%, 0% 100%)' },
    leadIn: { scale: 1.3, xPercent: -6, skewX: -5 },
    leadOut: { xPercent: 112, skewX: -14, opacity: 0.2, ease: 'power2.in' },
    destFrom: { scale: 1.2, xPercent: -4 },
  },
  // A burst of flame from the foot of the frame settles into the fire people sit around
  fire: {
    from: { clipPath: 'circle(0% at 50% 100%)' },
    to: { clipPath: 'circle(150% at 50% 100%)' },
    leadIn: { scale: 1.5, yPercent: 8 },
    leadOut: { opacity: 0, scale: 1.3, ease: 'power1.inOut' },
    destFrom: { scale: 1.18 },
  },
  // Earth rises from below: a hand in the soil. Then the eye lifts to the mountains
  earth: {
    from: { clipPath: 'inset(100% 0% 0% 0%)' },
    to: { clipPath: 'inset(0% 0% 0% 0%)' },
    leadIn: { scale: 1.12, yPercent: 10 },
    leadOut: { yPercent: 100, ease: 'power2.inOut' },
    destFrom: { yPercent: -24, scale: 1.14 },
  },
  // Silence does not move: it is simply there
  silence: { from: { opacity: 0 }, to: { opacity: 1 } },
};

function elements(env: SceneEnv) {
  const section = document.querySelector<HTMLElement>('[data-dims]');
  const stage = section?.querySelector<HTMLElement>('[data-dims-stage]');
  if (!section || !stage) return;
  const slides = $$('[data-dims-slide]', stage);
  const nav = $$<HTMLButtonElement>('[data-dims-go]', stage);
  const canvas = stage.querySelector<HTMLCanvasElement>('[data-dims-field]');
  const drop = stage.querySelector<HTMLElement>('[data-dims-drop]');
  const rings = $$('[data-dims-rings] span', stage);
  if (slides.length < 2) return;

  section.classList.add('is-pinned');
  env.cleanup(() => section.classList.remove('is-pinned'));
  const field = canvas ? createField(canvas) : undefined;
  if (field) env.cleanup(field.destroy);

  const HOLD = 0.6;
  const IN = 0.85;
  const OUT = 0.85;
  const WATER = 1;
  const state = { p: 0 };
  const activeFrom: number[] = [WATER * 0.42];
  const stops: number[] = [WATER + HOLD * 0.35];

  // The drop falls while the frame is still on its way up the screen…
  if (drop) {
    gsap.fromTo(
      drop,
      { y: () => -stage.clientHeight * 0.18, opacity: 0 },
      {
        y: () => stage.clientHeight * 0.56 - 24,
        opacity: 1,
        ease: 'power2.in',
        scrollTrigger: { trigger: stage, start: 'top 85%', end: 'top top', scrub: true, invalidateOnRefresh: true },
      },
    );
  }

  // The length of the whole sequence, known before it is built
  let total = WATER + HOLD;
  slides.slice(1).forEach((slide) => {
    total += (slide.querySelector('[data-dims-lead]') ? IN + OUT : 1.25) + HOLD;
  });

  const timeline = gsap.timeline({
    defaults: { ease: 'none' },
    onUpdate: () => update(),
    scrollTrigger: {
      trigger: stage,
      start: 'top top',
      end: () => `+=${Math.round(window.innerHeight * 0.6 * total)}`,
      pin: true,
      scrub: 0.6,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });

  // …lands as the frame comes to rest, and the water opens from where it fell
  const water = slides[0];
  timeline
    .fromTo(water, { clipPath: 'circle(0% at 50% 56%)' }, { clipPath: 'circle(150% at 50% 56%)', duration: WATER, ease: 'power1.in' }, 0)
    .fromTo(water.querySelector('[data-dims-dest]'), { scale: 1.3 }, { scale: 1, duration: WATER, ease: 'power1.out' }, 0);
  if (drop) timeline.fromTo(drop, { scale: 1 }, { scale: 0, duration: 0.04, immediateRender: false }, 0);
  if (rings.length) {
    timeline.fromTo(
      rings,
      { scale: 0, opacity: 0.9 },
      { scale: 1, opacity: 0, duration: 0.9, stagger: 0.13, ease: 'power1.out', immediateRender: false },
      0.01,
    );
  }
  if (canvas) timeline.fromTo(canvas, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.3);

  let at = WATER + HOLD;
  slides.forEach((slide, i) => {
    if (i === 0) return;
    const arrival = ARRIVALS[slide.dataset.dimsSlide ?? ''] ?? ARRIVALS.earth;
    const lead = slide.querySelector<HTMLElement>('[data-dims-lead]');
    const dest = slide.querySelector<HTMLElement>('[data-dims-dest]');
    const previous = slides[i - 1].querySelector('.dslide__content');
    const takes = lead ? IN : 1.25;
    timeline
      .fromTo(slide, arrival.from, { ...arrival.to, duration: takes }, at)
      .fromTo(previous, { opacity: 1, yPercent: 0 }, { opacity: 0, yPercent: -5, duration: 0.4, immediateRender: false }, at)
      .fromTo(state, { p: i - 1 }, { p: i, duration: takes, immediateRender: false }, at);
    if (lead && dest) {
      timeline
        .fromTo(lead, arrival.leadIn ?? {}, { scale: 1.06, xPercent: 0, yPercent: 0, skewX: 0, duration: takes }, at)
        .to(lead, { duration: OUT, ...arrival.leadOut }, at + takes)
        .fromTo(dest, arrival.destFrom ?? { scale: 1.15 }, { scale: 1, xPercent: 0, yPercent: 0, duration: OUT, ease: 'power1.out' }, at + takes);
    } else if (dest) {
      timeline.fromTo(dest, { scale: 1.2 }, { scale: 1, duration: takes }, at);
    }
    const arrived = at + takes + (lead ? OUT : 0);
    activeFrom.push(at + takes * 0.72);
    stops.push(arrived + HOLD * 0.35);
    at = arrived + HOLD;
  });
  timeline.to({}, { duration: 0.15 }, at - 0.15);

  let active = -2;
  let landed = false;
  const setActive = (index: number) => {
    if (index === active) return;
    active = index;
    slides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === index);
      const video = slide.querySelector<HTMLVideoElement>('[data-dims-video]');
      if (!video) return;
      if (i === index) void video.play().catch(() => {});
      else video.pause();
    });
    nav.forEach((button, i) => {
      button.classList.toggle('is-active', i === index);
      button.setAttribute('aria-current', String(i === index));
    });
    if (index >= 0) stage.dataset.dimension = slides[index].dataset.dimsSlide;
  };
  function update() {
    const time = timeline.time();
    field?.setProgress(state.p);
    stage!.style.setProperty('--p', String(timeline.progress()));
    let index = -1;
    activeFrom.forEach((from, i) => {
      if (time >= from) index = i;
    });
    setActive(index);
    // The moment the drop meets the water
    if (time > 0.03 && !landed) {
      landed = true;
      rippleDrop(water, 0.5, 0.56, 1.9);
    } else if (time < 0.01) {
      landed = false;
    }
  }

  nav.forEach((button, i) => {
    env.listen(button, 'click', () => {
      const trigger = timeline.scrollTrigger;
      if (!trigger) return;
      env.scrollTo(trigger.start + (trigger.end - trigger.start) * (stops[i] / timeline.duration()), 1.8);
    });
  });
  setActive(-1);
}

/* -- The path -------------------------------------------------------------------- */
function path() {
  const section = document.querySelector<HTMLElement>('[data-path]');
  if (!section) return;
  const line = section.querySelector<SVGElement>('[data-path-line]');
  const body = line?.parentElement;
  if (line && body) {
    gsap.fromTo(
      line,
      { clipPath: 'inset(0% 0% 100% 0%)' },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        ease: 'none',
        scrollTrigger: { trigger: body, start: 'top 72%', end: 'bottom 62%', scrub: 0.7 },
      },
    );
  }
  for (const way of $$('[data-path-way]', section)) {
    const trigger = { trigger: way, start: 'top 84%', once: true };
    gsap.from(way.querySelectorAll('.way__num, .way__name, .way__line'), {
      opacity: 0,
      y: 46,
      duration: 1.3,
      stagger: 0.09,
      ease: 'power3.out',
      scrollTrigger: trigger,
    });
    gsap.fromTo(
      way.querySelector('.way__thumb'),
      { clipPath: 'inset(0% 0% 100% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, delay: 0.15, ease: 'power3.inOut', scrollTrigger: trigger },
    );
    gsap.from(way.querySelector('.way__dot'), {
      scale: 0,
      duration: 1.1,
      ease: 'power3.out',
      scrollTrigger: { trigger: way, start: 'center 66%', once: true },
    });
  }
}

/* -- Nature's Technology: one day -------------------------------------------------- */
type RGB = [number, number, number];
/** One value per part of the day: dawn, morning, midday, afternoon, dusk, night. */
const DAY = {
  /** Where the sun is on its arc: 0 = rising, 0.5 = overhead, 1 = setting, beyond = below the horizon. */
  sun: [0.035, 0.24, 0.5, 0.75, 0.965, 1.16],
  core: [[255, 176, 112], [255, 238, 196], [255, 252, 236], [255, 232, 178], [255, 124, 70], [255, 96, 60]] as RGB[],
  halo: [[255, 150, 92], [255, 226, 172], [255, 250, 226], [255, 214, 150], [255, 104, 58], [255, 90, 50]] as RGB[],
  haloAlpha: [0.78, 0.6, 0.55, 0.62, 0.85, 0],
  glow: [[255, 158, 108], [255, 214, 160], [255, 240, 210], [255, 200, 130], [255, 108, 58], [120, 70, 110]] as RGB[],
  glowAlpha: [0.9, 0.28, 0, 0.3, 1, 0],
  far: [[84, 66, 106], [92, 128, 158], [88, 134, 158], [106, 126, 136], [78, 48, 92], [12, 17, 34]] as RGB[],
  mid: [[52, 42, 72], [60, 96, 110], [54, 102, 100], [74, 96, 88], [48, 30, 62], [7, 11, 22]] as RGB[],
  near: [[20, 18, 32], [26, 48, 46], [24, 54, 44], [32, 48, 38], [18, 12, 26], [3, 5, 11]] as RGB[],
  lake: [[112, 84, 118], [128, 172, 204], [104, 168, 212], [140, 166, 176], [136, 70, 92], [9, 14, 30]] as RGB[],
  snow: [[255, 204, 186], [246, 250, 255], [250, 252, 255], [255, 240, 216], [255, 172, 142], [70, 82, 118]] as RGB[],
  stars: [0.3, 0, 0, 0, 0.14, 1],
  /** Colour of the words: light on a dark sky, dark on a bright one. */
  tone: ['light', 'dark', 'dark', 'dark', 'light', 'light'],
};

function day(env: SceneEnv) {
  const section = document.querySelector<HTMLElement>('[data-day]');
  const stage = section?.querySelector<HTMLElement>('[data-day-stage]');
  const sun = stage?.querySelector<HTMLElement>('[data-day-sun]');
  if (!section || !stage || !sun) return;
  const grads = $$('[data-day-grad]', stage);
  const cards = $$('[data-day-card]', stage);
  const hours = $$<HTMLButtonElement>('[data-day-go]', stage);
  const starCanvas = stage.querySelector<HTMLCanvasElement>('[data-day-stars]');
  const last = cards.length - 1;
  if (last < 1) return;

  section.classList.add('is-pinned');
  env.cleanup(() => section.classList.remove('is-pinned'));
  const stars = starCanvas ? createStars(starCanvas) : undefined;
  if (stars) env.cleanup(stars.destroy);

  const state = { t: 0 };
  let width = 0;
  let height = 0;
  let horizon = 0;
  const layout = () => {
    width = stage.clientWidth;
    height = stage.clientHeight;
    // The land is drawn in a 1440 × 520 box, anchored to the foot of the stage,
    // with the waterline 190 units up from the bottom.
    horizon = 190 * Math.max(width / 1440, (height * 0.6) / 520);
    stage.style.setProperty('--horizon', `${horizon}px`);
  };

  const at = (values: number[], i: number, f: number) => mix(values[i], values[Math.min(last, i + 1)], f);
  const rgb = (values: RGB[], i: number, f: number) =>
    values[i].map((c, k) => Math.round(mix(c, values[Math.min(last, i + 1)][k], f))).join(' ');

  let activeCard = -2;
  let tone = '';
  const render = () => {
    const t = clamp(state.t, 0, last);
    const i = Math.min(last - 1, Math.floor(t));
    const f = t - i;
    const set = (name: string, value: string) => stage.style.setProperty(name, value);

    // Each sky is laid over the one before it
    grads.forEach((grad, k) => (grad.style.opacity = String(k === 0 ? 1 : clamp(t - (k - 1), 0, 1))));

    const s = at(DAY.sun, i, f);
    const x = width * (0.08 + 0.84 * clamp(s, 0, 1.05));
    const arc = (height - horizon) * 0.74;
    const y = height - horizon - Math.sin(Math.PI * s) * arc;
    sun.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    set('--sun-x', `${(x / width) * 100}%`);

    set('--core', rgb(DAY.core, i, f));
    set('--halo', rgb(DAY.halo, i, f));
    set('--halo-a', at(DAY.haloAlpha, i, f).toFixed(3));
    set('--glow', rgb(DAY.glow, i, f));
    set('--glow-a', at(DAY.glowAlpha, i, f).toFixed(3));
    set('--far', rgb(DAY.far, i, f));
    set('--mid', rgb(DAY.mid, i, f));
    set('--near', rgb(DAY.near, i, f));
    set('--lake', rgb(DAY.lake, i, f));
    set('--snow', rgb(DAY.snow, i, f));
    // The sun lies longest on the water when it is low
    const up = clamp(Math.sin(Math.PI * s), 0, 1);
    set('--shimmer', (s >= 0 && s <= 1 ? 0.25 + 0.7 * (1 - up) : 0).toFixed(3));
    stars?.setAlpha(at(DAY.stars, i, f));

    const nearest = Math.round(t);
    if (DAY.tone[nearest] !== tone) {
      tone = DAY.tone[nearest];
      stage.dataset.tone = tone;
    }
    const card = Math.abs(t - nearest) < 0.34 ? nearest : -1;
    if (card !== activeCard) {
      activeCard = card;
      cards.forEach((el, k) => el.classList.toggle('is-active', k === card));
    }
    hours.forEach((button, k) => {
      const on = k === nearest;
      if (button.classList.contains('is-active') !== on) {
        button.classList.toggle('is-active', on);
        button.setAttribute('aria-current', String(on));
      }
    });
  };

  const HOLD = 0.75;
  const total = HOLD * 0.6 + last * (1 + HOLD);
  const timeline = gsap.timeline({
    defaults: { ease: 'sine.inOut' },
    onUpdate: render,
    scrollTrigger: {
      trigger: stage,
      start: 'top top',
      end: () => `+=${Math.round(window.innerHeight * 0.62 * total)}`,
      pin: true,
      scrub: 0.7,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onRefresh() {
        layout();
        render();
      },
    },
  });
  const stops = [HOLD * 0.5];
  timeline.to({}, { duration: HOLD * 0.6 });
  for (let k = 1; k <= last; k++) {
    timeline.to(state, { t: k, duration: 1 }).to({}, { duration: HOLD });
    stops.push(timeline.duration() - HOLD * 0.6);
  }

  hours.forEach((button, k) => {
    env.listen(button, 'click', () => {
      const trigger = timeline.scrollTrigger;
      if (!trigger) return;
      env.scrollTo(trigger.start + (trigger.end - trigger.start) * (stops[k] / timeline.duration()), 2);
    });
  });

  layout();
  render();
}

export function homeScenes(env: SceneEnv) {
  settle();
  shuttle(env);
  elements(env);
  path();
  day(env);
}
