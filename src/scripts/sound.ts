/**
 * Optional soundscapes.
 *
 * - Off by default. Nothing is created, loaded or played until a visitor
 *   picks a soundscape in the header.
 * - Keeps playing while moving between pages (the engine lives outside the
 *   page that is swapped) and pauses when the tab is hidden.
 * - Each soundscape is either a file (`src` in data/soundscapes.ts) or a
 *   small Web Audio recipe below, so the site needs no audio assets to work.
 */
import { soundscapes, type Soundscape } from '../data/soundscapes';

type Cleanup = () => void;
type Recipe = (ctx: AudioContext, out: AudioNode) => Cleanup;

const LEVEL = 0.5;
const FADE_IN = 2.4;
const FADE_OUT = 1.4;

let ctx: AudioContext | null = null;
let current: { id: string; bus: GainNode; cleanup: Cleanup } | null = null;
const buffers: Partial<Record<'white' | 'pink' | 'brown', AudioBuffer>> = {};

const rand = (min: number, max: number) => min + Math.random() * (max - min);

/* -- Building blocks ---------------------------------------------------------- */
function noise(ac: AudioContext, colour: 'white' | 'pink' | 'brown') {
  if (!buffers[colour]) {
    const length = ac.sampleRate * 5;
    const buffer = ac.createBuffer(1, length, ac.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      if (colour === 'white') {
        data[i] = white;
      } else if (colour === 'pink') {
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
      } else {
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.5;
      }
    }
    buffers[colour] = buffer;
  }
  const source = ac.createBufferSource();
  source.buffer = buffers[colour]!;
  source.loop = true;
  source.start(0, Math.random() * 4);
  return source;
}

function filter(ac: AudioContext, type: BiquadFilterType, frequency: number, q = 0.7) {
  const node = ac.createBiquadFilter();
  node.type = type;
  node.frequency.value = frequency;
  node.Q.value = q;
  return node;
}

function gain(ac: AudioContext, value: number) {
  const node = ac.createGain();
  node.gain.value = value;
  return node;
}

/** Slow oscillator that gently moves a parameter around its resting value. */
function lfo(ac: AudioContext, target: AudioParam, rate: number, depth: number) {
  const osc = ac.createOscillator();
  osc.frequency.value = rate;
  const amount = gain(ac, depth);
  osc.connect(amount).connect(target);
  osc.start();
  return osc;
}

function chain(...nodes: AudioNode[]) {
  nodes.reduce((a, b) => a.connect(b));
}

/** A very short burst of filtered noise: a raindrop, a crackle. */
function burst(
  ac: AudioContext,
  out: AudioNode,
  o: { type: BiquadFilterType; frequency: number; q: number; level: number; length: number },
) {
  const source = ac.createBufferSource();
  source.buffer = buffers.white!;
  const band = filter(ac, o.type, o.frequency, o.q);
  const env = gain(ac, 0);
  const pan = ac.createStereoPanner();
  pan.pan.value = rand(-0.8, 0.8);
  const t = ac.currentTime;
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(o.level, t + 0.002);
  env.gain.exponentialRampToValueAtTime(0.0001, t + o.length);
  chain(source, band, env, pan, out);
  source.start(t, Math.random() * 4, o.length + 0.05);
}

/** Calls `fn` at irregular intervals until the returned function is called. */
function scatter(fn: () => void, minMs: number, maxMs: number): Cleanup {
  let timer = 0;
  const tick = () => {
    fn();
    timer = window.setTimeout(tick, rand(minMs, maxMs));
  };
  timer = window.setTimeout(tick, rand(minMs, maxMs));
  return () => window.clearTimeout(timer);
}

/** A bird: a short phrase of gliding sine notes, somewhere in the stereo field. */
function bird(ac: AudioContext, out: AudioNode) {
  const pan = ac.createStereoPanner();
  pan.pan.value = rand(-0.9, 0.9);
  pan.connect(out);
  const root = rand(2300, 4700);
  const loud = rand(0.012, 0.045);
  const notes = Math.floor(rand(2, 7));
  const pace = rand(0.09, 0.2);
  let t = ac.currentTime + 0.05;
  for (let n = 0; n < notes; n++) {
    const osc = ac.createOscillator();
    const env = gain(ac, 0);
    const length = rand(0.05, 0.13);
    const start = root * rand(0.88, 1.18);
    osc.frequency.setValueAtTime(start, t);
    osc.frequency.exponentialRampToValueAtTime(start * rand(0.78, 1.35), t + length);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(loud, t + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t + length);
    chain(osc, env, pan);
    osc.start(t);
    osc.stop(t + length + 0.02);
    t += pace * rand(0.8, 1.4);
  }
  window.setTimeout(() => pan.disconnect(), (t - ac.currentTime + 0.5) * 1000);
}

/* -- Recipes -------------------------------------------------------------------- */
const recipes: Record<Soundscape['synth'], Recipe> = {
  water(ac, out) {
    const body = filter(ac, 'bandpass', 850, 0.45);
    const sources = [noise(ac, 'pink'), noise(ac, 'white'), noise(ac, 'brown')];
    chain(sources[0], body, gain(ac, 0.55), out);
    const shimmer = gain(ac, 0.035);
    chain(sources[1], filter(ac, 'highpass', 2600), shimmer, out);
    chain(sources[2], filter(ac, 'lowpass', 230), gain(ac, 0.3), out);
    const movers = [lfo(ac, body.frequency, 0.11, 240), lfo(ac, shimmer.gain, 0.27, 0.02)];
    return () => [...sources, ...movers].forEach((n) => n.stop());
  },

  rain(ac, out) {
    noise(ac, 'white').stop(); // make sure the burst buffer exists
    const sources = [noise(ac, 'white'), noise(ac, 'brown')];
    chain(sources[0], filter(ac, 'highpass', 1300), filter(ac, 'lowpass', 7800), gain(ac, 0.11), out);
    chain(sources[1], filter(ac, 'lowpass', 480), gain(ac, 0.22), out);
    const drops = scatter(
      () =>
        burst(ac, out, {
          type: 'bandpass',
          frequency: rand(1600, 5200),
          q: 7,
          level: rand(0.04, 0.16),
          length: rand(0.03, 0.07),
        }),
      40,
      210,
    );
    return () => {
      drops();
      sources.forEach((n) => n.stop());
    };
  },

  wind(ac, out) {
    const band = filter(ac, 'bandpass', 430, 1.1);
    const level = gain(ac, 0.34);
    const sources = [noise(ac, 'pink'), noise(ac, 'brown')];
    chain(sources[0], band, level, out);
    chain(sources[1], filter(ac, 'lowpass', 170), gain(ac, 0.26), out);
    const movers = [
      lfo(ac, band.frequency, 0.07, 230),
      lfo(ac, band.frequency, 0.19, 80),
      lfo(ac, level.gain, 0.09, 0.16),
    ];
    return () => [...sources, ...movers].forEach((n) => n.stop());
  },

  fire(ac, out) {
    noise(ac, 'white').stop();
    const glow = gain(ac, 0.5);
    const sources = [noise(ac, 'brown'), noise(ac, 'pink')];
    chain(sources[0], filter(ac, 'lowpass', 330), glow, out);
    chain(sources[1], filter(ac, 'bandpass', 1700, 0.6), gain(ac, 0.022), out);
    const flutter = lfo(ac, glow.gain, 0.7, 0.07);
    const crackle = scatter(
      () =>
        burst(ac, out, {
          type: 'highpass',
          frequency: rand(1500, 3800),
          q: 0.8,
          level: rand(0.05, 0.3),
          length: rand(0.006, 0.03),
        }),
      30,
      380,
    );
    const pop = scatter(
      () =>
        burst(ac, out, {
          type: 'bandpass',
          frequency: rand(380, 720),
          q: 2,
          level: rand(0.15, 0.4),
          length: rand(0.04, 0.09),
        }),
      1400,
      5200,
    );
    return () => {
      crackle();
      pop();
      [...sources, flutter].forEach((n) => n.stop());
    };
  },

  forest(ac, out) {
    const band = filter(ac, 'bandpass', 620, 0.8);
    const air = gain(ac, 0.1);
    const sources = [noise(ac, 'pink'), noise(ac, 'white')];
    chain(sources[0], band, air, out);
    chain(sources[1], filter(ac, 'highpass', 3200), gain(ac, 0.008), out);
    const movers = [lfo(ac, band.frequency, 0.06, 200), lfo(ac, air.gain, 0.08, 0.05)];
    const birds = scatter(() => bird(ac, out), 900, 5200);
    return () => {
      birds();
      [...sources, ...movers].forEach((n) => n.stop());
    };
  },

  // Birds over water lapping at a shore: the sound of the homepage opening.
  lakeside(ac, out) {
    const lap = filter(ac, 'bandpass', 520, 0.5);
    const wave = gain(ac, 0.2);
    const sources = [noise(ac, 'pink'), noise(ac, 'brown'), noise(ac, 'white')];
    chain(sources[0], lap, wave, out);
    chain(sources[1], filter(ac, 'lowpass', 210), gain(ac, 0.2), out);
    const shimmer = gain(ac, 0.012);
    chain(sources[2], filter(ac, 'highpass', 3000), shimmer, out);
    const movers = [
      // Each small wave arrives, spreads and draws back
      lfo(ac, wave.gain, 0.17, 0.13),
      lfo(ac, lap.frequency, 0.17, 210),
      lfo(ac, lap.frequency, 0.05, 120),
      lfo(ac, shimmer.gain, 0.17, 0.009),
    ];
    const birds = scatter(() => bird(ac, out), 700, 3800);
    return () => {
      birds();
      [...sources, ...movers].forEach((n) => n.stop());
    };
  },
};

/** A recorded loop, when `src` is set for a soundscape. */
function fromFile(ac: AudioContext, out: AudioNode, src: string): Cleanup {
  const el = new Audio(src);
  el.loop = true;
  el.preload = 'auto';
  ac.createMediaElementSource(el).connect(out);
  void el.play().catch(() => {});
  return () => el.pause();
}

/* -- Engine ---------------------------------------------------------------------- */
function stop() {
  if (!ctx || !current) return;
  const { bus, cleanup } = current;
  current = null;
  const t = ctx.currentTime;
  bus.gain.cancelScheduledValues(t);
  bus.gain.setValueAtTime(bus.gain.value, t);
  bus.gain.linearRampToValueAtTime(0, t + FADE_OUT);
  window.setTimeout(() => {
    cleanup();
    bus.disconnect();
    if (!current) void ctx?.suspend();
  }, FADE_OUT * 1000 + 80);
}

async function play(id: string) {
  const scape = soundscapes.find((s) => s.id === id);
  if (!scape) return;
  if (current?.id === id) return;
  ctx ??= new AudioContext();
  await ctx.resume();
  stop();
  const bus = gain(ctx, 0);
  bus.connect(ctx.destination);
  const cleanup = scape.src ? fromFile(ctx, bus, scape.src) : recipes[scape.synth](ctx, bus);
  bus.gain.linearRampToValueAtTime(LEVEL, ctx.currentTime + FADE_IN);
  current = { id, bus, cleanup };
}

/* -- The homepage opening ---------------------------------------------------------
   These are only ever called after a visitor has pressed "Sound on". */

/** True while a soundscape is playing. */
export const soundIsOn = () => current !== null;

/** The soundscape that is playing, if any. */
export const currentSoundscape = () => current?.id ?? null;

/** Starts a soundscape from outside the header control, and updates the control. */
export async function playSoundscape(id: string) {
  await play(id);
  sync();
}

export function stopSound() {
  stop();
  sync();
}

/** A single drop landing on still water. */
export function dropSound() {
  if (!ctx || ctx.state !== 'running') return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const env = gain(ctx, 0);
  osc.frequency.setValueAtTime(1500, t);
  osc.frequency.exponentialRampToValueAtTime(420, t + 0.09);
  osc.frequency.exponentialRampToValueAtTime(760, t + 0.2);
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(0.5, t + 0.006);
  env.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
  chain(osc, env, ctx.destination);
  osc.start(t);
  osc.stop(t + 0.6);
  // The hollow after the drop
  const low = ctx.createOscillator();
  const lowEnv = gain(ctx, 0);
  low.frequency.setValueAtTime(190, t + 0.02);
  low.frequency.exponentialRampToValueAtTime(90, t + 0.5);
  lowEnv.gain.setValueAtTime(0, t);
  lowEnv.gain.linearRampToValueAtTime(0.28, t + 0.03);
  lowEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
  chain(low, lowEnv, ctx.destination);
  low.start(t);
  low.stop(t + 1);
}

/**
 * The noise of a city: traffic, a crowd, horns. Returns a function that fades
 * it away over `seconds`.
 */
export async function cityNoise(): Promise<(seconds?: number) => void> {
  ctx ??= new AudioContext();
  await ctx.resume();
  const ac = ctx;
  const bus = gain(ac, 0);
  bus.connect(ac.destination);
  bus.gain.linearRampToValueAtTime(0.42, ac.currentTime + 0.5);
  noise(ac, 'white').stop();
  const sources = [noise(ac, 'brown'), noise(ac, 'pink'), noise(ac, 'white')];
  chain(sources[0], filter(ac, 'lowpass', 190), gain(ac, 0.85), bus);
  const crowd = filter(ac, 'bandpass', 950, 0.6);
  const crowdLevel = gain(ac, 0.3);
  chain(sources[1], crowd, crowdLevel, bus);
  chain(sources[2], filter(ac, 'highpass', 4200), gain(ac, 0.02), bus);
  const movers = [lfo(ac, crowd.frequency, 0.9, 380), lfo(ac, crowdLevel.gain, 2.3, 0.12)];
  const horn = () => {
    const base = rand(310, 520);
    const t = ac.currentTime;
    const length = rand(0.12, 0.5);
    const env = gain(ac, 0);
    const pan = ac.createStereoPanner();
    pan.pan.value = rand(-0.9, 0.9);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(rand(0.03, 0.09), t + 0.02);
    env.gain.setValueAtTime(0.05, t + length);
    env.gain.exponentialRampToValueAtTime(0.0001, t + length + 0.12);
    const tone = filter(ac, 'lowpass', 1500);
    chain(tone, env, pan, bus);
    for (const ratio of [1, 1.26]) {
      const osc = ac.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = base * ratio;
      osc.connect(tone);
      osc.start(t);
      osc.stop(t + length + 0.2);
    }
  };
  const horns = scatter(horn, 180, 900);
  let stopped = false;
  return (seconds = 1.2) => {
    if (stopped) return;
    stopped = true;
    horns();
    const t = ac.currentTime;
    bus.gain.cancelScheduledValues(t);
    bus.gain.setValueAtTime(bus.gain.value, t);
    bus.gain.linearRampToValueAtTime(0, t + seconds);
    window.setTimeout(() => {
      [...sources, ...movers].forEach((n) => n.stop());
      bus.disconnect();
      if (!current) void ac.suspend();
    }, seconds * 1000 + 100);
  };
}

document.addEventListener('visibilitychange', () => {
  if (!ctx || !current) return;
  if (document.hidden) void ctx.suspend();
  else void ctx.resume();
});

/* -- Interface --------------------------------------------------------------------- */
function sync() {
  const root = document.querySelector<HTMLElement>('[data-sound]');
  if (!root) return;
  const on = current !== null;
  const label = on ? soundscapes.find((s) => s.id === current!.id)?.label : undefined;
  root.classList.toggle('is-on', on);
  const toggle = root.querySelector<HTMLButtonElement>('[data-sound-toggle]')!;
  toggle.setAttribute('aria-label', on ? `Sound on: ${label}. Change soundscape` : 'Sound off. Choose a soundscape');
  root.querySelector<HTMLElement>('[data-sound-state]')!.textContent = on ? label! : 'Sound';
  for (const option of root.querySelectorAll<HTMLButtonElement>('[data-sound-option]')) {
    option.setAttribute('aria-pressed', String(option.dataset.soundOption === (current?.id ?? 'off')));
  }
}

function setPanel(root: HTMLElement, open: boolean) {
  root.querySelector<HTMLElement>('[data-sound-panel]')!.hidden = !open;
  root.querySelector('[data-sound-toggle]')!.setAttribute('aria-expanded', String(open));
}

export function initSound() {
  const root = document.querySelector<HTMLElement>('[data-sound]');
  if (!root || root.dataset.ready) return sync();
  root.dataset.ready = 'true';
  if (!('AudioContext' in window)) {
    root.hidden = true;
    return;
  }
  const toggle = root.querySelector<HTMLButtonElement>('[data-sound-toggle]')!;
  toggle.addEventListener('click', () => setPanel(root, toggle.getAttribute('aria-expanded') !== 'true'));
  for (const option of root.querySelectorAll<HTMLButtonElement>('[data-sound-option]')) {
    option.addEventListener('click', async () => {
      const id = option.dataset.soundOption!;
      if (id === 'off') stop();
      else await play(id);
      sync();
      window.setTimeout(() => setPanel(root, false), 700);
    });
  }
  document.addEventListener('click', (event) => {
    if (root.isConnected && !root.contains(event.target as Node)) setPanel(root, false);
  });
  root.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    setPanel(root, false);
    toggle.focus();
  });
  sync();
}
