/**
 * A night sky: a field of stars, the band of the galaxy across it, a few
 * stars that twinkle and, now and then, one that falls. Drawn once to an
 * off-screen layer; only the twinkling is redrawn each frame.
 */
type Twinkler = { x: number; y: number; r: number; phase: number; speed: number; rgb: string };

const TINTS = ['255,255,255', '214,226,255', '255,238,214', '196,214,255'];

export function createStars(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { setAlpha() {}, destroy() {} };
  const layer = document.createElement('canvas');
  const paint = layer.getContext('2d')!;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let alpha = 0;
  let frame = 0;
  let alive = true;
  let visible = false;
  let twinklers: Twinkler[] = [];
  let falling: { x: number; y: number; vx: number; vy: number; born: number } | null = null;
  let nextFall = 5;

  // A repeatable scatter, so the sky does not reshuffle on every resize
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) / 2;

  const build = () => {
    seed = 7;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    canvas.width = layer.width = Math.round(width * dpr);
    canvas.height = layer.height = Math.round(height * dpr);
    paint.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint.clearRect(0, 0, width, height);

    // The galaxy: a soft band rising from the lower left to the upper right
    const ax = -0.1 * width, ay = 0.72 * height, bx = 1.1 * width, by = 0.02 * height;
    const length = Math.hypot(bx - ax, by - ay);
    const nx = -(by - ay) / length, ny = (bx - ax) / length;
    const spread = Math.min(width, height) * 0.13;
    paint.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) {
      const u = rnd();
      const off = gauss() * spread * 0.9;
      const x = ax + (bx - ax) * u + nx * off;
      const y = ay + (by - ay) * u + ny * off;
      const r = spread * (0.9 + rnd() * 1.5);
      const glow = paint.createRadialGradient(x, y, 0, x, y, r);
      const warm = rnd() > 0.6;
      glow.addColorStop(0, warm ? 'rgba(255,214,190,0.06)' : 'rgba(150,172,255,0.07)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      paint.fillStyle = glow;
      paint.fillRect(x - r, y - r, r * 2, r * 2);
    }
    const dust = Math.round(Math.min(2600, (width * height) / 520));
    for (let i = 0; i < dust; i++) {
      const u = rnd();
      const off = gauss() * spread;
      const x = ax + (bx - ax) * u + nx * off;
      const y = ay + (by - ay) * u + ny * off;
      paint.fillStyle = `rgba(${TINTS[Math.floor(rnd() * TINTS.length)]},${0.12 + rnd() * 0.5})`;
      const r = 0.3 + rnd() * 0.7;
      paint.fillRect(x, y, r, r);
    }
    // The rest of the sky
    paint.globalCompositeOperation = 'source-over';
    const count = Math.round(Math.min(900, (width * height) / 1700));
    twinklers = [];
    for (let i = 0; i < count; i++) {
      const x = rnd() * width;
      const y = Math.pow(rnd(), 1.25) * height * 0.86;
      const bright = rnd();
      const r = 0.35 + bright * bright * 1.35;
      const rgb = TINTS[Math.floor(rnd() * TINTS.length)];
      if (bright > 0.86 && twinklers.length < 90) {
        twinklers.push({ x, y, r: r + 0.3, phase: rnd() * Math.PI * 2, speed: 0.6 + rnd() * 2.2, rgb });
        continue;
      }
      paint.fillStyle = `rgba(${rgb},${0.3 + bright * 0.65})`;
      paint.beginPath();
      paint.arc(x, y, r, 0, Math.PI * 2);
      paint.fill();
    }
  };

  const render = (time: number) => {
    frame = 0;
    if (!alive || !visible || alpha < 0.01 || document.hidden || !width) return;
    const t = time / 1000;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(layer, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const s of twinklers) {
      const pulse = 0.45 + 0.55 * Math.sin(t * s.speed + s.phase);
      ctx.fillStyle = `rgba(${s.rgb},${0.25 + 0.75 * pulse})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(${s.rgb},${0.09 * pulse})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * 4, 0, Math.PI * 2);
      ctx.fill();
    }
    // A falling star
    if (!falling && t > nextFall && alpha > 0.8) {
      falling = {
        x: width * (0.2 + Math.random() * 0.6),
        y: height * (0.05 + Math.random() * 0.3),
        vx: (Math.random() > 0.5 ? 1 : -1) * (520 + Math.random() * 300),
        vy: 170 + Math.random() * 140,
        born: t,
      };
    }
    if (falling) {
      const age = t - falling.born;
      const life = 0.9;
      if (age > life) {
        falling = null;
        nextFall = t + 7 + Math.random() * 9;
      } else {
        const x = falling.x + falling.vx * age;
        const y = falling.y + falling.vy * age;
        const fade = Math.sin((age / life) * Math.PI);
        const tail = ctx.createLinearGradient(x, y, x - falling.vx * 0.16, y - falling.vy * 0.16);
        tail.addColorStop(0, `rgba(255,255,255,${0.9 * fade})`);
        tail.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = tail;
        ctx.lineWidth = 1.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - falling.vx * 0.16, y - falling.vy * 0.16);
        ctx.stroke();
      }
    }
    schedule();
  };
  const schedule = () => {
    if (!frame && alive) frame = requestAnimationFrame(render);
  };

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) schedule();
  });
  observer.observe(canvas);
  const resizer = new ResizeObserver(() => {
    build();
    schedule();
  });
  resizer.observe(canvas);
  const onVisibility = () => schedule();
  document.addEventListener('visibilitychange', onVisibility);
  build();

  return {
    /** 0 = daylight, 1 = full night. */
    setAlpha(value: number) {
      const was = alpha;
      alpha = value;
      canvas.style.opacity = String(value);
      if (was < 0.01 && value >= 0.01) schedule();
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
