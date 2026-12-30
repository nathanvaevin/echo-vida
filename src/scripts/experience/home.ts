/**
 * Scenes that belong to the homepage, in the order they are met:
 *
 *   settle    the invitation arrives quietly, a word at a time
 *   wave      "How do we become simple?": a swell of water carries seven
 *             words, one at a time, along the line under photograph and text
 *   elements  the five dimensions, held in place and scrolled through
 *   path      a line drawn from left to right past four ways in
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
import { DROP_FALL, dropReset, dropTimeline } from './drop';
import { day } from './day';

/* -- The invitation ------------------------------------------------------------ */
function settle() {
  for (const el of $$('[data-settle]:not([data-settle-done])')) {
    el.setAttribute('data-settle-done', '');
    const words = splitWords(el);
    // Quietly: each word lifts a little and clears as it is reached
    gsap.fromTo(
      words,
      { opacity: 0.1, y: 12 },
      {
        opacity: 1,
        y: 0,
        ease: 'power1.out',
        duration: 1,
        stagger: 0.12,
        scrollTrigger: { trigger: el, start: 'top 88%', end: 'top 34%', scrub: 0.8 },
      },
    );
  }
  const echo = document.querySelector<HTMLElement>('[data-invite-echo]');
  if (echo) {
    gsap.fromTo(
      echo.children,
      { scale: 0.5, opacity: 0 },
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
/**
 * One straight line under the photograph and the text. A swell of water sets
 * out along it from under the photograph, carrying a word; it rolls across to
 * the text, sinks back into the line, and the next one sets out. The
 * photograph changes with each word and holds until the next.
 */
function wave(env: SceneEnv) {
  const section = document.querySelector<HTMLElement>('[data-simple]');
  const strip = section?.querySelector<HTMLElement>('[data-wave]');
  const canvas = strip?.querySelector<HTMLCanvasElement>('canvas');
  const ctx = canvas?.getContext('2d');
  if (!section || !strip || !canvas || !ctx) return;
  const words = $$('[data-wave-word]', strip);
  const shots = $$('[data-simple-shot]', section);
  const insets = $$('[data-simple-inset]', section);
  if (!words.length) return;

  strip.classList.add('is-running');
  const tints = words.map((el) => getComputedStyle(el).getPropertyValue('--tint').trim() || '#6f7f5a');
  env.cleanup(() => {
    strip.classList.remove('is-running');
    words.forEach((el, i) => el.setAttribute('style', `--tint:${tints[i]}`));
    shots.forEach((el) => el.classList.remove('is-active'));
    insets.forEach((el) => el.classList.remove('is-active'));
  });

  /** Seconds a swell takes to cross, and how long two of them share the line. */
  const CROSS = 6.4;
  const OVERLAP = 1.25;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let span = 0;
  let rise = 0;
  let widths: number[] = [];
  const measure = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = strip.clientWidth;
    height = strip.clientHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    // A swell is about a third of the line on a wide screen, most of it on a phone
    span = clamp(width * 0.34, 220, 460);
    rise = height * 0.34;
    widths = words.map((el) => el.offsetWidth);
  };

  type Swell = { index: number; born: number };
  let swells: Swell[] = [];
  let clock = 0;
  let next = 0;

  const show = (index: number) => {
    const id = words[index].dataset.waveWord;
    shots.forEach((el) => el.classList.toggle('is-active', el.dataset.simpleShot === id));
    insets.forEach((el) => el.classList.toggle('is-active', el.dataset.simpleInset === id));
  };
  const launch = () => {
    swells.push({ index: next, born: clock });
    show(next);
    next = (next + 1) % words.length;
  };

  const smooth = (a: number, b: number, x: number) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  // Two layers of water, moving against each other inside the same swell
  const LAYERS = [
    { amp: 1, length: 0.46, speed: 2.1, phase: 0, fill: 0.2, line: 0.95 },
    { amp: 0.66, length: 0.3, speed: -1.5, phase: 1.9, fill: 0.26, line: 0.5 },
  ];
  const surface = (layer: (typeof LAYERS)[number], offset: number, strength: number) => {
    const u = offset / span;
    if (Math.abs(u) >= 0.5) return 0;
    const envelope = Math.cos(Math.PI * u) ** 2;
    const ripple = 0.6 + 0.4 * Math.sin((offset / (span * layer.length)) * Math.PI * 2 - clock * layer.speed + layer.phase);
    return strength * rise * layer.amp * envelope * ripple;
  };

  const draw = () => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const base = height;
    const lit = new Set<number>();
    for (const swell of swells) {
      const p = (clock - swell.born) / CROSS;
      const strength = smooth(0, 0.16, p) * (1 - smooth(0.76, 1, p));
      const centre = mix(span * 0.5, width - span * 0.5, p);
      for (const layer of LAYERS) {
        ctx.beginPath();
        ctx.moveTo(centre - span / 2, base);
        for (let o = -span / 2; o <= span / 2; o += 3) ctx.lineTo(centre + o, base - surface(layer, o, strength));
        ctx.lineTo(centre + span / 2, base);
        ctx.globalAlpha = layer.fill * Math.min(1, strength * 1.4);
        ctx.fillStyle = tints[swell.index];
        ctx.fill();
        ctx.beginPath();
        for (let o = -span / 2; o <= span / 2; o += 3) {
          const y = base - surface(layer, o, strength);
          if (o === -span / 2) ctx.moveTo(centre + o, y);
          else ctx.lineTo(centre + o, y);
        }
        ctx.globalAlpha = layer.line * Math.min(1, strength * 1.6);
        ctx.strokeStyle = tints[swell.index];
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }
      // The word rides the crest
      const el = words[swell.index];
      const w = widths[swell.index] || 0;
      const crest = surface(LAYERS[0], 0, strength);
      const seen = smooth(0.05, 0.2, p) * (1 - smooth(0.74, 0.94, p));
      const x = clamp(centre - w / 2, 0, Math.max(0, width - w));
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${(-crest - 14 - (1 - smooth(0.05, 0.22, p)) * 16).toFixed(1)}px, 0)`;
      el.style.opacity = seen.toFixed(3);
      lit.add(swell.index);
    }
    ctx.globalAlpha = 1;
    words.forEach((el, i) => {
      if (!lit.has(i) && el.style.opacity !== '0') el.style.opacity = '0';
    });
  };

  let running = false;
  const tick = (_time: number, delta: number) => {
    clock += Math.min(delta, 60) / 1000;
    swells = swells.filter((swell) => clock - swell.born < CROSS);
    const last = swells[swells.length - 1];
    if (!last || clock - last.born > CROSS - OVERLAP) launch();
    draw();
  };
  const setRunning = (on: boolean) => {
    if (on === running) return;
    running = on;
    if (on) gsap.ticker.add(tick);
    else gsap.ticker.remove(tick);
  };

  measure();
  ScrollTrigger.create({
    trigger: strip,
    start: 'top 96%',
    end: 'bottom 4%',
    onToggle: (self) => setRunning(self.isActive),
  });

  let resizeTimer = 0;
  const resizer = new ResizeObserver(() => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      measure();
      draw();
    }, 150);
  });
  resizer.observe(strip);
  env.cleanup(() => {
    resizer.disconnect();
    window.clearTimeout(resizeTimer);
    setRunning(false);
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
  const dropEl = stage.querySelector<HTMLElement>('[data-dims-drop]');
  const rings = $$('[data-dims-rings] span', stage);
  if (slides.length < 2) return;

  section.classList.add('is-pinned');
  env.cleanup(() => section.classList.remove('is-pinned'));
  const field = canvas ? createField(canvas) : undefined;
  if (field) env.cleanup(field.destroy);

  const HOLD = 0.6;
  const IN = 0.85;
  const OUT = 0.85;
  /** How long the frame rests on the water before the scroll moves it on. */
  const WATER = 1.3;
  const state = { p: 0 };
  /** The timeline can be rendered while it is still being built: wait until all of it exists. */
  let ready = false;
  const activeFrom: number[] = [0];
  const stops: number[] = [WATER * 0.4];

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

  /*
   * Water is not scrolled open. As the frame arrives a drop falls to its
   * centre, quickly, and the lake opens from the ripple it leaves there, in
   * its own time. Scrolling only moves on from the water to the next element.
   */
  const water = slides[0];
  const waterDest = water.querySelector<HTMLElement>('[data-dims-dest]');
  const CLOSED = 'circle(0% at 50% 50%)';
  let opened = false;
  let opening: gsap.core.Timeline | undefined;
  gsap.set(water, { clipPath: CLOSED });
  if (canvas) gsap.set(canvas, { opacity: 0 });
  timeline.to({}, { duration: WATER + HOLD }, 0);

  const openWater = (instant = false) => {
    opening?.kill();
    if (dropEl) dropReset(dropEl);
    const tl = gsap.timeline();
    opening = tl;
    const landed = dropEl && !instant ? DROP_FALL : 0;
    if (dropEl && !instant) {
      tl.add(
        dropTimeline(dropEl, {
          height: stage.clientHeight * 0.5 + 80,
          onLand: () => rippleDrop(water, 0.5, 0.5, 1.9),
        }),
        0,
      );
    }
    tl.fromTo(water, { clipPath: CLOSED }, { clipPath: 'circle(75% at 50% 50%)', duration: 2.3, ease: 'power2.inOut' }, landed);
    if (waterDest) tl.fromTo(waterDest, { scale: 1.3 }, { scale: 1, duration: 3.2, ease: 'power2.out' }, landed);
    if (rings.length) {
      tl.fromTo(rings, { scale: 0, opacity: 0.9 }, { scale: 1, opacity: 0, duration: 2.8, stagger: 0.3, ease: 'power1.out' }, landed);
    }
    if (canvas) tl.fromTo(canvas, { opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'none' }, landed + 0.9);
    const arrive = () => {
      opened = true;
      update();
    };
    if (instant) {
      tl.progress(1, true);
      arrive();
    } else {
      tl.add(arrive, landed + 0.8);
    }
  };
  const closeWater = () => {
    opening?.kill();
    opening = undefined;
    opened = false;
    if (dropEl) dropReset(dropEl);
    gsap.set(water, { clipPath: CLOSED });
    gsap.set(rings, { opacity: 0 });
    if (canvas) gsap.set(canvas, { opacity: 0 });
    update();
  };
  // The drop is let go a little before the frame comes to rest
  const gate = ScrollTrigger.create({
    trigger: section,
    start: 'top 26%',
    end: 'bottom top',
    onEnter: () => {
      if (!opening) openWater();
    },
    onLeaveBack: closeWater,
  });
  env.cleanup(() => {
    opening?.kill();
    if (dropEl) dropReset(dropEl);
    gsap.set([water, ...rings, ...(canvas ? [canvas] : [])], { clearProps: 'all' });
  });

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
    if (!ready) return;
    const time = timeline.time();
    field?.setProgress(state.p);
    stage!.style.setProperty('--p', String(timeline.progress()));
    // Arriving from further down the page, the water is simply already there
    if (!opening && time > WATER * 0.4 && window.scrollY >= gate.start) {
      openWater(true);
      return;
    }
    let index = -1;
    if (opened) {
      activeFrom.forEach((from, i) => {
        if (time >= from) index = i;
      });
    }
    setActive(index);
  }

  nav.forEach((button, i) => {
    env.listen(button, 'click', () => {
      const trigger = timeline.scrollTrigger;
      if (!trigger) return;
      env.scrollTo(trigger.start + (trigger.end - trigger.start) * (stops[i] / timeline.duration()), 1.8);
    });
  });
  ready = true;
  setActive(-1);
  update();
}

/* -- The path -------------------------------------------------------------------- */
/**
 * On a wide screen the path runs left to right: the line is drawn across, and
 * each way in appears as the line reaches it. On a narrow one it runs down
 * the page and is drawn as it is read.
 */
function path(env: SceneEnv) {
  const section = document.querySelector<HTMLElement>('[data-path]');
  if (!section) return;
  const ways = $$('[data-path-way]', section);
  const media = gsap.matchMedia();
  env.cleanup(() => media.revert());

  media.add('(min-width: 60rem)', () => {
    const line = section.querySelector<SVGElement>('[data-path-across]');
    const body = line?.parentElement ?? section;
    const timeline = gsap.timeline({ scrollTrigger: { trigger: body, start: 'top 74%', once: true } });
    if (line) {
      timeline.fromTo(
        line,
        { clipPath: 'inset(0% 100% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 2.8, ease: 'power1.inOut' },
        0,
      );
    }
    ways.forEach((way, i) => {
      const at = 0.2 + i * 0.58;
      timeline
        .from(way.querySelector('.way__dot'), { scale: 0, duration: 0.9, ease: 'back.out(2.4)' }, at)
        .fromTo(
          way.querySelector('.way__thumb'),
          { clipPath: 'inset(0% 0% 100% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power3.inOut' },
          at + 0.05,
        )
        .from(
          way.querySelectorAll('.way__num, .way__name, .way__line'),
          { opacity: 0, y: 32, duration: 1.2, stagger: 0.09, ease: 'power3.out' },
          at + 0.3,
        );
    });
  });

  media.add('(max-width: 59.99rem)', () => {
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
    for (const way of ways) {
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
  });
}

export function homeScenes(env: SceneEnv) {
  settle();
  wave(env);
  elements(env);
  path(env);
  day(env);
}
