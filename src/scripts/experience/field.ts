/**
 * One field of particles, five behaviours.
 *
 * The same points of light glint on water, blow past as petals on the wind
 * (air), rise as embers (fire), settle as dust (earth) and finally hold
 * completely still (silence). The position between two dimensions is
 * continuous, so the change follows the visitor's scroll.
 */

type Mode = {
  /** Base velocity in px/s at a reference height of 900px. */
  vx: number;
  vy: number;
  /** Sideways and vertical wandering, px/s. */
  wx: number;
  wy: number;
  /** Trail length, in seconds of travel. */
  trail: number;
  size: number;
  alpha: number;
  flicker: number;
  glow: number;
  rgb: [number, number, number];
};

const MODES: Mode[] = [
  // Water: glints of light on the surface, barely drifting
  { vx: 7, vy: -5, wx: 10, wy: 6, trail: 0, size: 1.5, alpha: 0.62, flicker: 1, glow: 0.7, rgb: [226, 242, 246] },
  // Air: petals and seeds carried across the frame on a gust
  { vx: 470, vy: 26, wx: 30, wy: 120, trail: 0.022, size: 2.3, alpha: 0.72, flicker: 0, glow: 0, rgb: [248, 226, 240] },
  // Fire: embers
  { vx: 8, vy: -120, wx: 60, wy: 20, trail: 0.035, size: 1.9, alpha: 0.95, flicker: 1, glow: 1, rgb: [255, 152, 72] },
  // Earth: dust settling, heavy and slow
  { vx: 5, vy: 13, wx: 9, wy: 3, trail: 0, size: 2.3, alpha: 0.46, flicker: 0, glow: 0, rgb: [216, 198, 163] },
  // Silence: everything stops
  { vx: 0, vy: 0, wx: 0, wy: 0, trail: 0, size: 1.3, alpha: 0.2, flicker: 0, glow: 0, rgb: [245, 240, 230] },
];

type Particle = { x: number; y: number; vx: number; vy: number; seed: number; phase: number };

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function createField(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { setProgress() {}, destroy() {} };

  let width = 0;
  let height = 0;
  let dpr = 1;
  let progress = 0;
  let frame = 0;
  let visible = false;
  let alive = true;
  let previous = performance.now();
  let particles: Particle[] = [];

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const count = Math.round(Math.min(190, Math.max(60, (width * height) / 7000)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: 0,
      vy: 0,
      seed: 0.35 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
    }));
  };

  const render = (time: number) => {
    frame = 0;
    if (!alive || !visible || document.hidden) return;
    const dt = Math.min(0.05, (time - previous) / 1000);
    previous = time;
    const t = time / 1000;

    const index = Math.min(MODES.length - 2, Math.max(0, Math.floor(progress)));
    const raw = Math.min(1, Math.max(0, progress - index));
    const f = raw * raw * (3 - 2 * raw);
    const a = MODES[index];
    const b = MODES[index + 1];
    const scale = height / 900;
    const m = {
      vx: mix(a.vx, b.vx, f) * scale,
      vy: mix(a.vy, b.vy, f) * scale,
      wx: mix(a.wx, b.wx, f) * scale,
      wy: mix(a.wy, b.wy, f) * scale,
      trail: mix(a.trail, b.trail, f),
      size: mix(a.size, b.size, f),
      alpha: mix(a.alpha, b.alpha, f),
      flicker: mix(a.flicker, b.flicker, f),
      glow: mix(a.glow, b.glow, f),
      r: Math.round(mix(a.rgb[0], b.rgb[0], f)),
      g: Math.round(mix(a.rgb[1], b.rgb[1], f)),
      b: Math.round(mix(a.rgb[2], b.rgb[2], f)),
    };

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.lineCap = 'round';
    ctx.globalCompositeOperation = m.glow > 0.3 ? 'lighter' : 'source-over';

    const ease = Math.min(1, dt * 3.2);
    const pad = 40;
    for (const p of particles) {
      const tvx = m.vx * p.seed + Math.sin(t * 1.3 + p.phase) * m.wx;
      const tvy = m.vy * p.seed + Math.cos(t * 1.1 + p.phase * 1.7) * m.wy;
      p.vx += (tvx - p.vx) * ease;
      p.vy += (tvy - p.vy) * ease;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.x < -pad) p.x += width + pad * 2;
      else if (p.x > width + pad) p.x -= width + pad * 2;
      if (p.y < -pad) p.y += height + pad * 2;
      else if (p.y > height + pad) p.y -= height + pad * 2;

      const flicker = 1 - m.flicker * (0.5 + 0.5 * Math.sin(t * 7 + p.phase * 5)) * 0.65;
      const alpha = m.alpha * (0.45 + 0.55 * p.seed) * flicker;
      const tx = p.x - p.vx * m.trail - 0.01;
      const ty = p.y - p.vy * m.trail;
      const size = m.size * (0.5 + p.seed);

      if (m.glow > 0.05) {
        ctx.strokeStyle = `rgba(${m.r},${m.g},${m.b},${alpha * 0.16 * m.glow})`;
        ctx.lineWidth = size * 5;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
      }
      ctx.strokeStyle = `rgba(${m.r},${m.g},${m.b},${alpha})`;
      ctx.lineWidth = size;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();
    }
    schedule();
  };
  const schedule = () => {
    if (!frame && alive) frame = requestAnimationFrame(render);
  };

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) {
      previous = performance.now();
      schedule();
    }
  });
  observer.observe(canvas);
  const resizer = new ResizeObserver(resize);
  resizer.observe(canvas);
  const onVisibility = () => {
    previous = performance.now();
    schedule();
  };
  document.addEventListener('visibilitychange', onVisibility);
  resize();

  return {
    /** 0 = water … 4 = silence; fractions blend two neighbours. */
    setProgress(value: number) {
      progress = value;
    },
    destroy() {
      alive = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    },
  };
}
