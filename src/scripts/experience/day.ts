/**
 * Nature's Technology on the homepage: one day at the lake. The sun crosses
 * the sky as the page is scrolled, the land and the water take its colours,
 * and at the end the stars come out. Markup: components/home/DayCycle.astro.
 *
 * The landscape itself is drawn when the site is built. Here it is only
 * coloured: every value below is written to the stage as a CSS custom
 * property and the drawing picks it up.
 *
 * Called inside a gsap.context(), so tweens and scroll triggers are reverted
 * when the page is left; anything else is handed to `env.cleanup`.
 */
import gsap from 'gsap';
import { $$, clamp, mix, type SceneEnv } from './dom';
import { createStars } from './stars';

/* -- Nature's Technology: one day -------------------------------------------------- */
type RGB = [number, number, number];
/** One value per part of the day: dawn, morning, midday, afternoon, dusk, night. */
const DAY = {
  /**
   * Where the sun is on its arc: 0 = rising, 0.5 = overhead, 1 = setting, beyond = below the horizon.
   * Dawn and dusk are only starting points: the sun is then set on the ridge it rises over.
   */
  sun: [0.035, 0.24, 0.5, 0.75, 0.965, 1.16],
  core: [[255, 176, 112], [255, 238, 196], [255, 252, 236], [255, 232, 178], [255, 124, 70], [255, 96, 60]] as RGB[],
  halo: [[255, 150, 92], [255, 226, 172], [255, 250, 226], [255, 214, 150], [255, 104, 58], [255, 90, 50]] as RGB[],
  haloAlpha: [0.78, 0.6, 0.55, 0.62, 0.85, 0],
  glow: [[255, 158, 108], [255, 214, 160], [255, 240, 210], [255, 200, 130], [255, 108, 58], [120, 70, 110]] as RGB[],
  glowAlpha: [0.9, 0.28, 0, 0.3, 1, 0],

  /* The land, from the far range (0) to the near shore (4): paler and nearer the colour of the sky with distance */
  land: [
    [[176, 132, 150], [164, 190, 212], [150, 186, 216], [176, 180, 184], [176, 104, 112], [18, 26, 52]],
    [[132, 98, 138], [124, 158, 188], [112, 154, 190], [138, 150, 160], [128, 74, 110], [14, 20, 42]],
    [[86, 64, 104], [78, 116, 126], [64, 112, 112], [88, 108, 98], [78, 46, 88], [9, 14, 30]],
    [[52, 40, 74], [46, 84, 84], [38, 84, 74], [54, 78, 62], [44, 28, 60], [6, 9, 20]],
    [[22, 18, 36], [22, 46, 44], [20, 50, 40], [28, 46, 36], [18, 12, 28], [3, 5, 11]],
  ] as RGB[][],
  /** The haze between the ranges: the colour of the sky where it meets the land. */
  haze: [[255, 212, 154], [251, 236, 201], [220, 240, 251], [249, 213, 148], [255, 198, 106], [23, 33, 66]] as RGB[],
  hazeAlpha: [1, 0.85, 0.7, 0.85, 1, 0.9],
  /** Low sun on the slopes that face it: the east at dawn, the west at dusk. */
  lit: [[255, 162, 118], [255, 236, 204], [232, 244, 255], [255, 222, 164], [255, 124, 84], [40, 52, 92]] as RGB[],
  east: [0.62, 0.4, 0.16, 0.04, 0, 0],
  west: [0, 0.04, 0.16, 0.4, 0.62, 0],
  /** Snow in the light, and snow in shadow. */
  snow: [[255, 196, 168], [255, 252, 244], [255, 255, 255], [255, 244, 220], [255, 164, 124], [56, 70, 110]] as RGB[],
  snowShade: [[150, 124, 168], [196, 214, 236], [212, 228, 244], [192, 202, 216], [142, 98, 148], [21, 29, 56]] as RGB[],
  snowEast: [1, 0.95, 0.9, 0.3, 0.04, 0.22],
  snowWest: [0.04, 0.3, 0.9, 0.95, 1, 0.22],
  /** The lake: far water takes the low sky, near water the high sky. */
  waterFar: [[250, 190, 150], [214, 228, 232], [188, 222, 244], [240, 220, 180], [255, 170, 112], [20, 30, 62]] as RGB[],
  waterNear: [[116, 88, 130], [98, 150, 194], [58, 128, 192], [110, 146, 168], [104, 58, 98], [5, 8, 20]] as RGB[],
  waterLight: [[255, 224, 196], [244, 250, 255], [236, 248, 255], [255, 244, 220], [255, 206, 160], [120, 140, 200]] as RGB[],
  mist: [[255, 226, 204], [250, 248, 240], [240, 248, 255], [255, 240, 214], [255, 196, 170], [70, 88, 134]] as RGB[],
  mistAlpha: [0.9, 0.35, 0, 0, 0.3, 0.4],
  cloud: [[255, 178, 150], [255, 255, 250], [255, 255, 255], [255, 240, 214], [255, 138, 112], [36, 46, 80]] as RGB[],
  cloudAlpha: [0.6, 0.55, 0.5, 0.5, 0.6, 0.35],
  birds: [1, 0.6, 0, 0, 0.35, 0],
  stars: [0.3, 0, 0, 0, 0.14, 1],
  /** Colour of the words: light on a dark sky, dark on a bright one. */
  tone: ['light', 'dark', 'dark', 'dark', 'light', 'light'],
};

/** The landscape is drawn 1440 × 520 with the waterline 190 up from its foot. */
const DRAWN = { width: 1440, height: 520, water: 190 };

export function day(env: SceneEnv) {
  const section = document.querySelector<HTMLElement>('[data-day]');
  const stage = section?.querySelector<HTMLElement>('[data-day-stage]');
  const sun = stage?.querySelector<HTMLElement>('[data-day-sun]');
  if (!section || !stage || !sun) return;
  const grads = $$('[data-day-grad]', stage);
  const cards = $$('[data-day-card]', stage);
  const hours = $$<HTMLButtonElement>('[data-day-go]', stage);
  const starCanvas = stage.querySelector<HTMLCanvasElement>('[data-day-stars]');
  const land = stage.querySelector<SVGElement>('[data-day-land]');
  const glitter = stage.querySelector<HTMLElement>('[data-day-glitter]');
  const disc = sun.querySelector<HTMLElement>('b');
  const last = cards.length - 1;
  if (last < 1) return;

  section.classList.add('is-pinned');
  env.cleanup(() => section.classList.remove('is-pinned', 'is-asleep'));
  const stars = starCanvas ? createStars(starCanvas) : undefined;
  if (stars) env.cleanup(stars.destroy);

  // The clouds, the ripples and the birds rest while the scene is off the screen
  const watcher = new IntersectionObserver(([entry]) => section.classList.toggle('is-asleep', !entry.isIntersecting));
  watcher.observe(stage);
  env.cleanup(() => watcher.disconnect());

  /* The outline of the land against the sky, as drawn: one height per step, in the units of the drawing */
  const skyline = (land?.dataset.skyline ?? '').split(',').map(Number);
  const skyFrom = Number(land?.dataset.skylineFrom ?? 0);
  const skyStep = Number(land?.dataset.skylineStep ?? 8);

  const state = { t: 0 };
  let width = 0;
  let height = 0;
  let horizon = 0;
  let unit = 1;
  let radius = 30;
  /** How far the sun climbs, and how square its path is (1 = a plain arc). */
  let arc = 0;
  let shape = 1;
  const sunStops = DAY.sun.slice();

  /** Height of the land above the waterline, in pixels, between two points across the stage. */
  const ridge = (from: number, to: number) => {
    const index = (px: number) => Math.round(((px - width / 2) / unit + DRAWN.width / 2 - skyFrom) / skyStep);
    let top = 0;
    for (let i = Math.max(0, index(from)); i <= Math.min(skyline.length - 1, index(to)); i++) {
      if (skyline[i] > top) top = skyline[i];
    }
    return top * unit;
  };
  const sunX = (s: number) => width * (0.08 + 0.84 * clamp(s, 0, 1.05));
  /** Height of the sun above the waterline. */
  const sunLift = (s: number) => {
    const v = Math.sin(Math.PI * s);
    return Math.sign(v) * Math.abs(v) ** shape * arc;
  };
  /** The space the words of a card take up, whatever is hidden or still moving into place. */
  const words = (card: HTMLElement) => {
    const range = document.createRange();
    range.selectNodeContents(card);
    return range.getBoundingClientRect();
  };

  const layout = () => {
    const box = stage.getBoundingClientRect();
    width = box.width;
    height = box.height;
    unit = (land ? land.getBoundingClientRect().height : height * 0.6) / DRAWN.height;
    horizon = DRAWN.water * unit;
    radius = (disc?.offsetWidth || 60) / 2;
    const sky = height - horizon;

    // Each card is lifted clear of whatever stands beneath it
    const gap = clamp(height * 0.03, 16, 32);
    const headroom = clamp(height * 0.075, 44, 84);
    const tops = cards.map((card) => {
      const list = card.querySelector('ul') ?? card;
      const span = list.getBoundingClientRect();
      const margin = 22 * unit;
      const clear = ridge(span.left - box.left - margin, span.right - box.left + margin) + gap;
      const lift = Math.max(gap, Math.min(clear, sky - card.offsetHeight - headroom));
      card.style.setProperty('--lift', `${Math.round(lift)}px`);
      return sky - lift - card.offsetHeight;
    });

    // The sun's path. On a narrow screen the words run the width of the sky,
    // so the arc is raised and squared off until the sun stands clear of them
    // at midday and in the morning and afternoon.
    const over = (k: number, s: number) => {
      const span = words(cards[k]);
      const x = sunX(s);
      return x + radius + 16 > span.left - box.left && x - radius - 16 < span.right - box.left;
    };
    const clearOf = (k: number) => sky - Math.max(radius + 12, tops[k] - radius - 14);
    arc = sky * 0.74;
    shape = 1;
    if (cards[2] && over(2, DAY.sun[2])) arc = Math.max(arc, clearOf(2));
    for (const k of [1, 3]) {
      if (!cards[k] || !over(k, DAY.sun[k])) continue;
      const lift = sunLift(DAY.sun[k]);
      const card = cards[k];
      // Only if the sun would otherwise stand behind the words
      if (sky - lift + radius < tops[k] || sky - lift - radius > tops[k] + card.offsetHeight) continue;
      const wanted = Math.min(clearOf(k), arc * 0.985);
      shape = Math.min(shape, clamp(Math.log(wanted / arc) / Math.log(Math.sin(Math.PI * DAY.sun[k])), 0.12, 1));
    }

    // Dawn and dusk: the sun stands on the ridge it rises over and sets behind.
    // Where on its path that is depends on the ridge, and the ridge on where
    // the sun is, so the answer is closed in on over a few rounds.
    const crest = (s: number) => ridge(sunX(s) - radius * 0.6, sunX(s) + radius * 0.6) + radius * 0.25;
    const reach = (lift: number) => (arc > 0 ? Math.asin(clamp(lift / arc, 0, 1) ** (1 / shape)) / Math.PI : 0);
    let rise = DAY.sun[0];
    let fall = DAY.sun[4];
    for (let round = 0; round < 8; round++) {
      rise = Math.min(0.2, reach(crest(rise)));
      fall = Math.max(0.8, 1 - reach(crest(fall)));
    }
    sunStops[0] = rise;
    sunStops[4] = fall;
  };

  const at = (values: number[], i: number, f: number) => mix(values[i], values[Math.min(last, i + 1)], f);
  const rgb = (values: RGB[], i: number, f: number) =>
    values[i].map((c, k) => Math.round(mix(c, values[Math.min(last, i + 1)][k], f))).join(' ');

  // Only what has changed is written, so nothing is restyled while the day stands still
  const written: Record<string, string> = {};
  const set = (name: string, value: string) => {
    if (written[name] === value) return;
    written[name] = value;
    stage.style.setProperty(name, value);
  };

  let activeCard = -2;
  let tone = '';
  const render = () => {
    const t = clamp(state.t, 0, last);
    const i = Math.min(last - 1, Math.floor(t));
    const f = t - i;

    // Each sky is laid over the one before it
    grads.forEach((grad, k) => (grad.style.opacity = String(k === 0 ? 1 : clamp(t - (k - 1), 0, 1))));

    const s = at(sunStops, i, f);
    const x = sunX(s);
    const y = height - horizon - sunLift(s);
    sun.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    if (glitter) glitter.style.transform = `translate3d(${(x - width / 2).toFixed(1)}px, 0, 0)`;
    set('--sun-x', `${((x / width) * 100).toFixed(2)}%`);

    set('--core', rgb(DAY.core, i, f));
    set('--halo', rgb(DAY.halo, i, f));
    set('--halo-a', at(DAY.haloAlpha, i, f).toFixed(3));
    set('--glow', rgb(DAY.glow, i, f));
    set('--glow-a', at(DAY.glowAlpha, i, f).toFixed(3));
    DAY.land.forEach((layer, k) => set(`--c${k}`, rgb(layer, i, f)));
    set('--haze', rgb(DAY.haze, i, f));
    set('--haze-a', at(DAY.hazeAlpha, i, f).toFixed(3));
    set('--lit', rgb(DAY.lit, i, f));
    set('--east', at(DAY.east, i, f).toFixed(3));
    set('--west', at(DAY.west, i, f).toFixed(3));
    set('--snow', rgb(DAY.snow, i, f));
    set('--snow-shade', rgb(DAY.snowShade, i, f));
    set('--snow-east', at(DAY.snowEast, i, f).toFixed(3));
    set('--snow-west', at(DAY.snowWest, i, f).toFixed(3));
    set('--water-far', rgb(DAY.waterFar, i, f));
    set('--water-near', rgb(DAY.waterNear, i, f));
    set('--water-light', rgb(DAY.waterLight, i, f));
    set('--mist', rgb(DAY.mist, i, f));
    set('--mist-a', at(DAY.mistAlpha, i, f).toFixed(3));
    set('--cloud', rgb(DAY.cloud, i, f));
    set('--cloud-a', at(DAY.cloudAlpha, i, f).toFixed(3));
    set('--birds', at(DAY.birds, i, f).toFixed(3));
    // The near layers slide a little against the far ones as the day goes by
    set('--drift', (t / last - 0.5).toFixed(4));
    // The sun lies longest on the water when it is low, and not at all once the land hides it
    const lift = sunLift(s);
    const risen = clamp((lift - ridge(x - radius, x + radius) + radius) / (radius * 2), 0, 1);
    const low = 1 - clamp(lift / arc, 0, 1);
    set('--shimmer', (risen * (0.3 + 0.7 * low)).toFixed(3));
    const night = at(DAY.stars, i, f);
    set('--star-a', night.toFixed(3));
    stars?.setAlpha(night);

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

  // The length of the timeline is worked out beforehand: the scroll trigger
  // asks for it while the timeline is still being built.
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
      env.scrollTo(trigger.start + (trigger.end - trigger.start) * (stops[k] / total), 2);
    });
  });

  layout();
  render();
}
