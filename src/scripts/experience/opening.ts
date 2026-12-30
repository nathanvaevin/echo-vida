/**
 * The homepage opening.
 *
 *   1. The start screen (components/home/Start.astro): the logo, "Start
 *      intro" and "Turn on sound". Nothing plays until the visitor asks.
 *   2. The film, on the hero's canvas: moments of everyday life, cut faster
 *      and faster into more and more panes, slow and go dark. One drop falls
 *      to the middle of the screen. From its ripple the landscape opens.
 *   3. The hero: a slow slideshow in which each photograph dissolves into
 *      the next, and the headline typed a few words at a time. It begins by
 *      itself when the hero is scrolled to, or at the end of the film.
 *   4. "Start with intention": one guided breath, and on the way out the page
 *      moves on to the next section.
 *
 * Everything degrades: without WebGL the photographs cross-fade in the page
 * itself and the film is a simple fade from dark; with reduced motion none
 * of this runs.
 */
import gsap from 'gsap';
import type Lenis from 'lenis';
import { openingSoundscape } from '../../data/soundscapes';
import { cityNoise, dropSound, playSoundscape, soundIsOn, stopSound } from '../sound';
import { dropReset, dropTimeline, DROP_FALL } from './drop';

const MAX_DROPS = 4;
/** How many everyday-life frames the film cuts between. */
const LIFE = 5;
const SLIDE_SECONDS = 8;

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uA;
uniform sampler2D uB;
uniform sampler2D uC0;
uniform sampler2D uC1;
uniform sampler2D uC2;
uniform sampler2D uC3;
uniform sampler2D uC4;
uniform vec2 uRes;
uniform vec2 uImgA;
uniform vec2 uImgB;
uniform vec2 uFocusA;
uniform vec2 uFocusB;
uniform vec2 uImgC0;
uniform vec2 uImgC1;
uniform vec2 uImgC2;
uniform vec2 uImgC3;
uniform vec2 uImgC4;
uniform float uStrips;
uniform float uTime;
uniform float uCityTime;
uniform float uCity;
uniform float uGlitch;
uniform float uDark;
uniform float uReveal;
uniform float uRing;
uniform float uMix;
uniform float uZoomA;
uniform float uZoomB;
uniform vec4 uDrops[${MAX_DROPS}];

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
  return v;
}
// object-fit: cover, honouring a focal point
vec2 cover(vec2 st, vec2 img, vec2 focus, float aspect) {
  float ri = img.x / img.y;
  vec2 s = aspect > ri ? vec2(1.0, ri / aspect) : vec2(aspect / ri, 1.0);
  return st * s + (1.0 - s) * focus;
}
vec3 lifeTex(float i, vec2 st, float aspect) {
  st = clamp(st, 0.0, 1.0);
  if (i < 0.5) return texture2D(uC0, cover(st, uImgC0, vec2(0.5), aspect)).rgb;
  if (i < 1.5) return texture2D(uC1, cover(st, uImgC1, vec2(0.5), aspect)).rgb;
  if (i < 2.5) return texture2D(uC2, cover(st, uImgC2, vec2(0.5), aspect)).rgb;
  if (i < 3.5) return texture2D(uC3, cover(st, uImgC3, vec2(0.5), aspect)).rgb;
  return texture2D(uC4, cover(st, uImgC4, vec2(0.5), aspect)).rgb;
}

// One pane of the montage: a moment held for a beat while the camera leans
// in, then pushed out of the pane by the next one, blurred by its own speed.
vec3 pane(vec2 st, float clock, float seed, float dir, vec2 axis, float aspect) {
  float beat = floor(clock);
  float f = fract(clock);
  float i0 = mod(beat + seed, ${LIFE}.0);
  float i1 = mod(beat + seed + 1.0, ${LIFE}.0);
  float w = smoothstep(0.6, 1.0, f);
  float speed = sin(w * 3.14159);
  float smear = speed * 0.085 + uGlitch * 0.1;
  float along = dot(st, axis);
  vec3 col = vec3(0.0);
  for (int k = 0; k < 9; k++) {
    // jittered, so the blur reads as grain and not as repeated ghosts
    float o = (float(k) - 4.0 + hash(st * 731.0 + float(k) * 1.7 + beat) - 0.5) * 0.25;
    float pos = along + dir * w + o * smear;
    float q = floor(pos);
    // still inside the pane: the moment being left; beyond it: the one arriving
    float use = abs(q) < 0.5 ? i0 : i1;
    float lean = abs(q) < 0.5 ? 1.03 + 0.06 * f : 1.03;
    vec2 s = st + axis * (pos - q - along);
    s = (s - 0.5) / lean + 0.5;
    col += lifeTex(use, s, aspect);
  }
  return col / 9.0;
}

// Everyday life: one full frame at first, then more and more panes side by
// side, each running to its own clock, as when too much arrives at once.
vec3 life(vec2 uv, float aspect) {
  float n = max(1.0, floor(uStrips + 0.001));
  float single = step(n, 1.5);
  float column = floor(uv.x * n);
  float fx = fract(uv.x * n);
  float dir = single > 0.5 ? 1.0 : (mod(column, 2.0) < 0.5 ? 1.0 : -1.0);
  vec2 axis = single > 0.5 ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  float clock = uCityTime * (1.0 + (1.0 - single) * 0.3 * hash(vec2(column, n)))
              + (1.0 - single) * hash(vec2(column + 2.3, n)) * 5.0;
  float seed = (1.0 - single) * floor(hash(vec2(column, 7.7 + n)) * 4.999);
  vec3 col = pane(vec2(fx, uv.y), clock, seed, dir, axis, aspect / n);

  // A hairline of dark between panes
  float edge = min(fx, 1.0 - fx) * uRes.x / n;
  col *= mix(smoothstep(0.0, 2.5, edge), 1.0, single);

  // Graded like one film: a little less colour, a little warmth, grain, soft corners
  float l = dot(col, vec3(0.3, 0.59, 0.11));
  col = mix(vec3(l), col, 0.74) * vec3(1.05, 1.0, 0.93);
  col = col * 1.08 + (hash(uv * uRes + uTime) - 0.5) * 0.06;
  col *= 1.0 - 0.75 * dot(uv - 0.5, uv - 0.5);
  return col;
}

void main() {
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2(vUv.x * aspect, vUv.y);
  vec2 centre = vec2(0.5 * aspect, 0.5);
  float fromCentre = length(p - centre);

  // Rings travelling outward from each drop
  vec2 push = vec2(0.0);
  float crest = 0.0;
  for (int i = 0; i < ${MAX_DROPS}; i++) {
    vec4 d = uDrops[i];
    float age = uTime - d.z;
    if (d.w <= 0.0 || age < 0.0 || age > 7.0) continue;
    vec2 dir = p - vec2(d.x * aspect, d.y);
    float dist = length(dir);
    float x = dist - age * 0.19;
    float env = exp(-x * x * 150.0) * exp(-age * 0.62) * d.w * smoothstep(0.0, 0.25, age);
    float w = sin(x * 92.0) * env;
    push += normalize(dir + 1e-5) * w;
    crest += w;
  }
  // The one large ripple the landscape arrives on
  float rx = fromCentre - uReveal;
  float ring = sin(rx * 46.0) * exp(-rx * rx * 34.0) * uRing;
  push += normalize(p - centre + 1e-5) * ring * 2.4;
  crest += ring * 1.6;

  // How much of the landscape shows here: all of it, except during the film
  float open = uCity > 0.5 ? 1.0 - smoothstep(uReveal - 0.3, uReveal + 0.02, fromCentre) : 1.0;

  vec3 nature = vec3(0.0);
  if (open > 0.0) {
    vec2 swell = vec2(fbm(p * 1.5 + vec2(uTime * 0.05, 0.0)), fbm(p * 1.5 + vec2(4.2, uTime * 0.04))) - 0.5;
    vec2 move = push * 0.0095 + swell * 0.007;
    vec2 sa = (vUv - 0.5) / uZoomA + 0.5 + move;
    nature = texture2D(uA, cover(sa, uImgA, uFocusA, aspect)).rgb;
    if (uMix > 0.001) {
      // Two photographs, one dissolving into the other like ink into water
      float grain = fbm(p * 2.3 + 7.0);
      float blend = smoothstep(0.0, 0.42, uMix * 1.62 - grain * 0.62);
      vec2 stir = (vec2(grain, fbm(p * 2.3 + 19.0)) - 0.5) * 0.05 * sin(uMix * 3.14159);
      vec2 sb = (vUv - 0.5) / uZoomB + 0.5 + move - stir;
      nature = mix(texture2D(uA, cover(sa + stir, uImgA, uFocusA, aspect)).rgb, texture2D(uB, cover(sb, uImgB, uFocusB, aspect)).rgb, blend);
    }
    nature += crest * 0.06;

    // Drifting mist through the middle of the frame
    float mist = fbm(vec2(p.x * 1.1 - uTime * 0.018, p.y * 2.3 + uTime * 0.006));
    float bandY = smoothstep(0.08, 0.5, vUv.y) * smoothstep(0.98, 0.5, vUv.y);
    nature = mix(nature, vec3(0.84, 0.81, 0.77), smoothstep(0.42, 0.92, mist) * bandY * 0.3);
  }

  vec3 col = nature;
  if (uCity > 0.5) {
    vec3 dark = open < 1.0 ? life(vUv, aspect) * (1.0 - uDark) : vec3(0.0);
    col = mix(dark, nature * (0.55 + 0.45 * smoothstep(0.0, 0.5, uReveal - fromCentre)), open);
  }
  gl_FragColor = vec4(col, 1.0);
}`;

type Slide = { img: HTMLImageElement; texture: WebGLTexture | null; focus: [number, number]; since: number };

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

function loadImage(src: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function whenReady(img: HTMLImageElement) {
  if (!img.complete || !img.naturalWidth) {
    await new Promise<void>((resolve) => {
      img.addEventListener('load', () => resolve(), { once: true });
      img.addEventListener('error', () => resolve(), { once: true });
    });
  }
  try {
    await img.decode();
  } catch {
    /* already painted, or failed: the caller checks naturalWidth */
  }
  return img.naturalWidth > 0;
}

/* -- The canvas ------------------------------------------------------------------ */
function createStage(film: HTMLElement, canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'default' });
  if (!gl) return;
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

  const u = (name: string) => gl.getUniformLocation(program, name);
  const loc = {
    res: u('uRes'), imgA: u('uImgA'), imgB: u('uImgB'), focusA: u('uFocusA'), focusB: u('uFocusB'),
    imgC: [u('uImgC0'), u('uImgC1'), u('uImgC2'), u('uImgC3'), u('uImgC4')], strips: u('uStrips'), time: u('uTime'),
    cityTime: u('uCityTime'), city: u('uCity'), glitch: u('uGlitch'), dark: u('uDark'), reveal: u('uReveal'),
    ring: u('uRing'), mix: u('uMix'), zoomA: u('uZoomA'), zoomB: u('uZoomB'), drops: u('uDrops'),
  };
  gl.uniform1i(u('uA'), 0);
  gl.uniform1i(u('uB'), 1);
  for (let i = 0; i < LIFE; i++) gl.uniform1i(u(`uC${i}`), 2 + i);

  const texture = (source: TexImageSource) => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    try {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    } catch {
      return null;
    }
    return tex;
  };

  const t0 = performance.now();
  const now = () => (performance.now() - t0) / 1000;

  const slides: Slide[] = Array.from(film.querySelectorAll<HTMLImageElement>('.hero__slide img')).map((img) => {
    const [fx = '50%', fy = '50%'] = getComputedStyle(img).objectPosition.split(' ');
    return { img, texture: null, focus: [parseFloat(fx) / 100 || 0, 1 - (parseFloat(fy) / 100 || 0)], since: 0 };
  });
  const lifeFrames: (WebGLTexture | null)[] = Array(LIFE).fill(null);

  /** Everything the film and the slideshow animate. */
  const state = {
    city: 0, glitch: 0, dark: 0, reveal: 3, ring: 0, mix: 0, cityRate: 1, strips: 1,
    current: 0, next: 0,
  };
  const drops = new Float32Array(MAX_DROPS * 4);
  let dropIndex = 0;
  const drop = (x: number, y: number, strength: number) => {
    drops.set([x, y, now(), strength], dropIndex * 4);
    dropIndex = (dropIndex + 1) % MAX_DROPS;
  };

  let alive = true;
  let visible = true;
  let frame = 0;
  let live = false;
  let cityTime = 0;
  let previous = now();

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round(film.clientWidth * dpr));
    const h = Math.max(1, Math.round(film.clientHeight * dpr));
    if (canvas.width === w && canvas.height === h) return;
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
    gl.uniform2f(loc.res, w, h);
  };

  const zoom = (slide: Slide, t: number) => 1.03 + 0.075 * clamp((t - slide.since) / 18, 0, 1);

  const render = () => {
    frame = 0;
    const a = slides[state.current];
    if (!alive || !visible || document.hidden || !a?.texture) return;
    const t = now();
    const dt = Math.min(0.05, t - previous);
    previous = t;
    cityTime += dt * state.cityRate;
    resize();

    const b = slides[state.next]?.texture ? slides[state.next] : a;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, a.texture);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, b.texture);
    gl.uniform2f(loc.imgA, a.img.naturalWidth, a.img.naturalHeight);
    gl.uniform2f(loc.imgB, b.img.naturalWidth, b.img.naturalHeight);
    gl.uniform2f(loc.focusA, a.focus[0], a.focus[1]);
    gl.uniform2f(loc.focusB, b.focus[0], b.focus[1]);
    gl.uniform1f(loc.zoomA, zoom(a, t));
    gl.uniform1f(loc.zoomB, zoom(b, t));
    gl.uniform1f(loc.time, t);
    gl.uniform1f(loc.cityTime, cityTime);
    gl.uniform1f(loc.city, state.city);
    gl.uniform1f(loc.glitch, state.glitch);
    gl.uniform1f(loc.dark, state.dark);
    gl.uniform1f(loc.reveal, state.reveal);
    gl.uniform1f(loc.ring, state.ring);
    gl.uniform1f(loc.mix, state.mix);
    gl.uniform1f(loc.strips, state.strips);
    gl.uniform4fv(loc.drops, drops);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!live) {
      live = true;
      canvas.classList.add('is-live');
    }
    schedule();
  };
  const schedule = () => {
    if (!frame && alive) frame = requestAnimationFrame(render);
  };

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) {
      previous = now();
      schedule();
    }
  });
  observer.observe(film);
  const onVisibility = () => {
    previous = now();
    schedule();
  };
  document.addEventListener('visibilitychange', onVisibility);
  resize();

  return {
    state,
    slides,
    drop,
    now,
    /** Half the diagonal of the frame, in the units the ripple travels in. */
    reach: () => Math.hypot(film.clientWidth / film.clientHeight / 2, 0.5),
    async loadSlide(index: number) {
      const slide = slides[index];
      if (!slide || slide.texture) return !!slide?.texture;
      if (!(await whenReady(slide.img)) || !alive) return false;
      slide.texture = texture(slide.img);
      slide.since = now();
      schedule();
      return !!slide.texture;
    },
    /** Loads the everyday-life frames; fewer than five are repeated to fill the set. */
    async loadLife(sources: string[]) {
      if (lifeFrames.every(Boolean)) return true;
      const loaded = (await Promise.all(sources.slice(0, LIFE).map(loadImage))).filter((img): img is HTMLImageElement => !!img);
      if (!alive || !loaded.length) return false;
      for (let i = 0; i < LIFE; i++) {
        const img = loaded[i % loaded.length];
        gl.activeTexture(gl.TEXTURE2 + i);
        lifeFrames[i] = texture(img);
        gl.uniform2f(loc.imgC[i], img.naturalWidth, img.naturalHeight);
      }
      gl.activeTexture(gl.TEXTURE0);
      return lifeFrames.every(Boolean);
    },
    /** Winds the film's clock back to the first frame. */
    rewind() {
      cityTime = 0;
      schedule();
    },
    isLive: () => live,
    destroy() {
      alive = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.classList.remove('is-live');
    },
  };
}

/* -- The typed headline ---------------------------------------------------------- */
function createTypewriter(title: HTMLElement) {
  const segments = Array.from(title.querySelectorAll<HTMLElement>('[data-type-seg]')).map((segment) => {
    const chars: HTMLElement[] = [];
    const walk = (node: Node) => {
      for (const child of Array.from(node.childNodes)) {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          for (const char of child.textContent ?? '') {
            if (/\s/.test(char)) {
              frag.append(char);
              continue;
            }
            const span = document.createElement('span');
            span.className = 'tc';
            span.textContent = char;
            chars.push(span);
            frag.append(span);
          }
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          walk(child);
        }
      }
    };
    if (!segment.querySelector('.tc')) walk(segment);
    else chars.push(...Array.from(segment.querySelectorAll<HTMLElement>('.tc')));
    return chars;
  });
  const all = segments.flat();
  all.forEach((char) => char.classList.remove('is-on', 'is-caret'));
  let timer = 0;
  let caret: HTMLElement | undefined;
  const setCaret = (char?: HTMLElement) => {
    caret?.classList.remove('is-caret');
    caret = char;
    caret?.classList.add('is-caret');
  };
  return {
    /** Types the line; resolves when the last letter is down. */
    run() {
      return new Promise<void>((resolve) => {
        let s = 0;
        let c = 0;
        const step = () => {
          const chars = segments[s];
          if (!chars) {
            timer = window.setTimeout(() => setCaret(undefined), 1800);
            resolve();
            return;
          }
          const char = chars[c];
          char.classList.add('is-on');
          setCaret(char);
          c++;
          if (c >= chars.length) {
            s++;
            c = 0;
            // The small silence between "The art", "of" and the rest
            timer = window.setTimeout(step, s < segments.length ? 720 : 0);
          } else {
            timer = window.setTimeout(step, 62 + Math.random() * 58);
          }
        };
        timer = window.setTimeout(step, 350);
      });
    },
    /** Takes every letter back, ready to be typed again. */
    reset() {
      window.clearTimeout(timer);
      all.forEach((char) => char.classList.remove('is-on'));
      setCaret(undefined);
    },
    destroy() {
      window.clearTimeout(timer);
    },
  };
}

/* -- Putting it together --------------------------------------------------------- */
export function initOpening(options: { getLenis: () => Lenis | undefined }) {
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  if (!hero) return;
  const root = document.documentElement;
  const start = document.querySelector<HTMLElement>('[data-start]');
  const curtain = start?.querySelector<HTMLElement>('[data-start-curtain]');
  const film = hero.querySelector<HTMLElement>('[data-hero-film]')!;
  const canvas = hero.querySelector<HTMLCanvasElement>('[data-hero-canvas]')!;
  const cover = hero.querySelector<HTMLElement>('[data-hero-cover]')!;
  const dropEl = hero.querySelector<HTMLElement>('[data-hero-drop]')!;
  const title = hero.querySelector<HTMLElement>('[data-typewriter]')!;
  const arrivals = Array.from(hero.querySelectorAll<HTMLElement>('[data-hero-in]'));
  const ui = hero.querySelector<HTMLElement>('[data-opening-ui]')!;
  const soundButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-opening-sound]'));
  const skipButton = hero.querySelector<HTMLButtonElement>('[data-opening-skip]')!;

  const cleanups: (() => void)[] = [];
  const listen = (target: EventTarget, type: string, handler: (event: any) => void) => {
    target.addEventListener(type, handler);
    cleanups.push(() => target.removeEventListener(type, handler));
  };
  let alive = true;

  const typewriter = createTypewriter(title);
  gsap.set(arrivals, { opacity: 0, y: 18 });
  hero.classList.add('is-live');

  const stage = createStage(film, canvas);
  if (stage) void stage.loadSlide(0);
  const domSlides = Array.from(film.querySelectorAll<HTMLElement>('.hero__slide'));

  /* Slideshow ------------------------------------------------------------------ */
  let slideTimer = 0;
  let slideTween: gsap.core.Tween | undefined;
  let index = 0;
  const advance = async () => {
    if (!alive) return;
    const count = domSlides.length;
    if (count < 2) return;
    const next = (index + 1) % count;
    if (stage) {
      if (await stage.loadSlide(next)) {
        if (!alive) return;
        stage.slides[next].since = stage.now();
        stage.state.next = next;
        slideTween = gsap.to(stage.state, {
          mix: 1,
          duration: 3.4,
          ease: 'sine.inOut',
          onComplete() {
            stage.state.current = next;
            stage.state.mix = 0;
          },
        });
      }
    }
    // The photographs in the page follow along; they are what shows without WebGL
    domSlides.forEach((slide, i) => slide.classList.toggle('is-active', i === next));
    index = next;
    slideTimer = window.setTimeout(advance, SLIDE_SECONDS * 1000);
  };
  const startSlideshow = () => {
    window.clearTimeout(slideTimer);
    slideTimer = window.setTimeout(advance, SLIDE_SECONDS * 1000);
    if (stage) void stage.loadSlide(1);
  };

  /* Words ---------------------------------------------------------------------- */
  let opened = false;
  let typing = 0;
  const open = (delay = 0.5) => {
    if (opened) return;
    opened = true;
    root.classList.remove('opening-on');
    document.dispatchEvent(new Event('echo:intro-open'));
    options.getLenis()?.start();
    gsap.to(arrivals[0], { opacity: 1, y: 0, duration: 1.6, ease: 'power3.out', delay });
    typing = window.setTimeout(() => {
      if (!alive) return;
      void typewriter.run().then(() => {
        if (opened) gsap.to(arrivals.slice(1), { opacity: 1, y: 0, duration: 1.6, ease: 'power3.out', delay: 0.25, stagger: 0.15 });
      });
    }, delay * 1000 + 400);
    startSlideshow();
  };
  /** Clears the hero again, so the film can end on it a second time. */
  const close = () => {
    opened = false;
    window.clearTimeout(typing);
    window.clearTimeout(slideTimer);
    typewriter.reset();
    gsap.killTweensOf(arrivals);
    gsap.set(arrivals, { opacity: 0, y: 18 });
  };
  // Scrolled to without the film: the hero simply begins
  const watcher = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting && !playing) open(0.3);
    },
    { threshold: 0.4 },
  );
  watcher.observe(hero);

  /* The film ------------------------------------------------------------------- */
  let timeline: gsap.core.Timeline | undefined;
  let fall: gsap.core.Timeline | undefined;
  let playing = false;
  let phase: 'life' | 'dark' | 'nature' = 'nature';
  let sound = soundIsOn();
  let quietCity: ((seconds?: number) => void) | undefined;

  const reflectSound = () => {
    for (const button of soundButtons) {
      button.setAttribute('aria-pressed', String(sound));
      const label = button.querySelector('[data-opening-sound-label]');
      if (label) label.textContent = sound ? 'Sound is on' : 'Turn on sound';
      else button.setAttribute('aria-label', sound ? 'Turn sound off' : 'Turn sound on');
    }
  };
  reflectSound();
  const noise = async () => {
    const quiet = await cityNoise();
    if (sound && phase === 'life' && alive) quietCity = quiet;
    else quiet(0.5);
  };
  for (const button of soundButtons) {
    listen(button, 'click', () => {
      sound = !sound;
      reflectSound();
      if (!sound) {
        quietCity?.(0.3);
        quietCity = undefined;
        stopSound();
      } else if (phase === 'life') {
        void noise();
      } else if (phase === 'nature') {
        void playSoundscape(openingSoundscape);
      }
    });
  }

  const land = () => {
    phase = 'nature';
    stage?.drop(0.5, 0.5, 1.7);
    if (sound) void playSoundscape(openingSoundscape).then(dropSound);
  };

  const end = () => {
    playing = false;
    if (stage) Object.assign(stage.state, { city: 0, reveal: 3, ring: 0 });
  };

  /* The film's frames are fetched once, ahead of the click, so it starts without a pause */
  let lifeReady: Promise<boolean> | undefined;
  const loadLife = () => {
    if (!stage) return Promise.resolve(false);
    if (!lifeReady) {
      let life: string[] = [];
      try {
        life = JSON.parse(film.dataset.life ?? '[]');
      } catch {
        /* no frames: open on the landscape */
      }
      lifeReady = stage.loadLife(life).then((ok) => {
        if (!ok) lifeReady = undefined;
        return ok;
      });
    }
    return lifeReady;
  };
  const warmTimer = window.setTimeout(() => void loadLife(), 1600);
  cleanups.push(() => window.clearTimeout(warmTimer));

  const play = async () => {
    const s = stage?.state;
    const waited = <T,>(promise: Promise<T>, ms: number, fallback: T) =>
      Promise.race([promise, new Promise<T>((resolve) => window.setTimeout(() => resolve(fallback), ms))]);
    const [first, hasLife] = stage
      ? await Promise.all([waited(stage.loadSlide(0), 6000, false), waited(loadLife(), 4500, false)])
      : [false, false];
    if (!alive || !playing) return;

    if (!stage || !s || !first) {
      // No canvas: the photograph simply comes up out of the dark
      gsap.to(cover, { opacity: 0, duration: 2.6, ease: 'power2.inOut', delay: 0.4, onStart: () => open(1.2), onComplete: end });
      return;
    }

    const reach = stage.reach() + 0.62;
    // Narrow screens have room for fewer panes side by side
    const wide = film.clientWidth / film.clientHeight;
    const panes = wide > 1.2 ? [3, 5] : wide > 0.8 ? [2, 3] : [2, 2];
    timeline = gsap.timeline();
    const tl = timeline;
    let t = 0;
    if (hasLife) {
      phase = 'life';
      stage.rewind();
      Object.assign(s, { city: 1, glitch: 0, dark: 0, reveal: -0.4, ring: 0, cityRate: 0.95, strips: 1, current: 0, next: 0, mix: 0 });
      if (sound) {
        stopSound();
        void noise();
      }
      tl.to(cover, { opacity: 0, duration: 0.6, ease: 'none' }, 0)
        // One moment after another, each held long enough to be seen, a little faster each time…
        .to(s, { cityRate: 1.9, duration: 4.5, ease: 'power1.in' }, 0)
        // …then several at once
        .set(s, { strips: panes[0] }, 4.5)
        .to(s, { cityRate: 2.3, duration: 1.2, ease: 'none' }, 4.5)
        .set(s, { strips: panes[1] }, 5.7)
        .to(s, { cityRate: 2.8, duration: 1.0, ease: 'none' }, 5.7)
        // Everything slows into a smear of light, and the light goes
        .add(() => {
          phase = 'dark';
          quietCity?.(1.4);
          quietCity = undefined;
        }, 6.7)
        .to(s, { glitch: 1, duration: 1.3, ease: 'power1.in' }, 6.5)
        .to(s, { cityRate: 0.25, duration: 1.3, ease: 'power2.out' }, 6.7)
        .to(s, { dark: 1, duration: 1.3, ease: 'power1.inOut' }, 6.7);
      t = 8.0;
    } else {
      Object.assign(s, { city: 1, glitch: 0, dark: 1, reveal: -0.4, ring: 0, strips: 1, current: 0, next: 0, mix: 0 });
      tl.to(cover, { opacity: 0, duration: 0.4, ease: 'none' }, 0);
      t = 0.7;
    }
    // One drop, to the middle of the screen; where it lands the place opens
    fall = dropTimeline(dropEl, { height: hero.clientHeight * 0.5 + 80, onLand: land });
    const landed = t + DROP_FALL;
    tl.add(fall, t)
      .set(s, { ring: 1 }, landed)
      .to(s, { reveal: reach, duration: 3.6, ease: 'power1.inOut' }, landed)
      .to(s, { ring: 0, duration: 2.4, ease: 'power1.in' }, landed + 1.7)
      .to(ui, { autoAlpha: 0, duration: 0.7 }, landed + 0.9)
      .add(() => open(0.2), landed + 1.6)
      .add(end, landed + 3.9);
  };

  /** "Start intro": the start screen goes dark, and the film plays on the hero. */
  const begin = async () => {
    if (playing) return;
    playing = true;
    const lenis = options.getLenis();
    lenis?.stop();
    try {
      sessionStorage.setItem('echo-intro', '1');
    } catch {
      /* private mode */
    }
    if (curtain) await gsap.to(curtain, { opacity: 1, duration: 0.7, ease: 'power1.inOut' });
    if (!alive) return;
    close();
    slideTween?.kill();
    domSlides.forEach((slide, i) => slide.classList.toggle('is-active', i === 0));
    index = 0;
    gsap.set(cover, { opacity: 1 });
    gsap.set(ui, { autoAlpha: 1 });
    root.classList.add('opening-on');
    // The film is shown on the hero: bring it into the window, unseen
    if (lenis) lenis.scrollTo(hero, { immediate: true, force: true, offset: 0 });
    else hero.scrollIntoView();
    if (curtain) gsap.set(curtain, { opacity: 0 });
    void play();
  };
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-start-film]')) {
    listen(button, 'click', begin);
    listen(button, 'pointerenter', () => void loadLife());
    listen(button, 'focus', () => void loadLife());
  }

  const skip = () => {
    if (!playing) return;
    timeline?.kill();
    quietCity?.(0.3);
    quietCity = undefined;
    phase = 'nature';
    gsap.killTweensOf(cover);
    gsap.set(cover, { opacity: 0 });
    dropReset(dropEl);
    end();
    if (stage) stage.state.dark = 1;
    if (sound) void playSoundscape(openingSoundscape);
    open(0.1);
  };
  listen(skipButton, 'click', skip);

  /* Start with intention ------------------------------------------------------- */
  const guide = hero.querySelector<HTMLElement>('[data-breath-guide]')!;
  const disc = guide.querySelector<HTMLElement>('[data-breath-disc]')!;
  const ring = guide.querySelector<HTMLElement>('.breath__ring')!;
  const word = guide.querySelector<HTMLElement>('[data-breath-word]')!;
  let breath: gsap.core.Timeline | undefined;

  const endBreath = (immediate = false) => {
    if (!breath) return;
    breath.kill();
    breath = undefined;
    options.getLenis()?.start();
    gsap.to(guide, {
      autoAlpha: 0,
      duration: immediate ? 0 : 0.8,
      onComplete() {
        guide.hidden = true;
        word.textContent = '';
      },
    });
  };
  const say = (text: string) => {
    gsap.to(word, {
      opacity: 0,
      y: -10,
      duration: 0.5,
      ease: 'power2.in',
      onComplete() {
        word.textContent = text;
        gsap.fromTo(word, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out' });
      },
    });
  };

  listen(hero.querySelector<HTMLElement>('[data-intention]')!, 'click', (event: MouseEvent) => {
    const lenis = options.getLenis();
    const target = document.querySelector<HTMLElement>('#invitation');
    if (!lenis || !target || breath) return;
    event.preventDefault();
    lenis.stop();
    guide.hidden = false;
    word.textContent = '';
    const IN = 5;
    const OUT = 7;
    breath = gsap
      .timeline({ onComplete: () => endBreath(true) })
      .fromTo(guide, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1, ease: 'power2.out' }, 0)
      .set([disc, ring], { scale: 0.3 }, 0)
      .add(() => say('Breathe in'), 0.3)
      .to(disc, { scale: 1, duration: IN, ease: 'sine.inOut' }, 0.9)
      .to(ring, { scale: 1.06, duration: IN, ease: 'sine.inOut' }, 1.05)
      .add(() => say('Breathe out'), IN + 1.3)
      // As the breath leaves, the page moves on
      .add(() => {
        lenis.scrollTo(target, {
          duration: OUT - 0.4,
          easing: (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2),
          lock: true,
          force: true,
        });
      }, IN + 1.9)
      .to(disc, { scale: 0.16, duration: OUT, ease: 'sine.inOut' }, IN + 1.9)
      .to(ring, { scale: 0.2, duration: OUT, ease: 'sine.inOut' }, IN + 2.05)
      .to(guide, { autoAlpha: 0, duration: 3, ease: 'power1.inOut' }, IN + 1.9 + OUT - 3.4);
  });
  listen(guide.querySelector<HTMLElement>('[data-breath-close]')!, 'click', () => endBreath());
  listen(document, 'keydown', (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    endBreath();
    skip();
  });

  return {
    destroy() {
      alive = false;
      cleanups.forEach((fn) => fn());
      window.clearTimeout(slideTimer);
      window.clearTimeout(typing);
      watcher.disconnect();
      slideTween?.kill();
      timeline?.kill();
      breath?.kill();
      quietCity?.(0.3);
      dropReset(dropEl);
      gsap.killTweensOf([cover, ui, guide, disc, ring, word, ...arrivals]);
      if (curtain) gsap.killTweensOf(curtain);
      if (stage) gsap.killTweensOf(stage.state);
      typewriter.destroy();
      stage?.destroy();
      root.classList.remove('opening-on');
    },
  };
}
