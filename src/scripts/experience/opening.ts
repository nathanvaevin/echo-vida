/**
 * The homepage opening.
 *
 *   1. The film: a city, cut fast and pulled apart, fades to dark. One drop
 *      falls. From its ripple the landscape opens. (First visit of a session
 *      only; `?intro` in the address plays it again.)
 *   2. The hero: a slow slideshow drawn on a canvas, so the water answers the
 *      pointer and each photograph dissolves into the next.
 *   3. The headline, typed a few words at a time.
 *   4. "Start with intention": one guided breath, and on the way out the page
 *      moves on to the next section.
 *
 * Everything degrades: without WebGL the photographs cross-fade in the page
 * itself and the film is skipped; with reduced motion none of this runs.
 */
import gsap from 'gsap';
import type Lenis from 'lenis';
import { openingSoundscape } from '../../data/soundscapes';
import { cityNoise, dropSound, playSoundscape, soundIsOn, stopSound } from '../sound';

const MAX_DROPS = 8;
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
uniform vec2 uRes;
uniform vec2 uImgA;
uniform vec2 uImgB;
uniform vec2 uFocusA;
uniform vec2 uFocusB;
uniform vec2 uImgC0;
uniform vec2 uImgC1;
uniform vec2 uImgC2;
uniform vec2 uPointer;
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
vec3 cityTex(float i, vec2 st, float aspect) {
  st = fract(st);
  if (i < 0.5) return texture2D(uC0, cover(st, uImgC0, vec2(0.5), aspect)).rgb;
  if (i < 1.5) return texture2D(uC1, cover(st, uImgC1, vec2(0.5), aspect)).rgb;
  return texture2D(uC2, cover(st, uImgC2, vec2(0.5), aspect)).rgb;
}

// The city: hard cuts, lurching zooms, torn slices, colours pulled apart
vec3 city(vec2 uv, float aspect) {
  float g = uGlitch;
  float beat = floor(uCityTime * 6.5);
  float f = fract(uCityTime * 6.5);
  float r1 = hash(vec2(beat, 1.7));
  float r2 = hash(vec2(beat, 9.2));
  float r3 = hash(vec2(beat, 4.4));
  float i0 = floor(r1 * 2.999);
  float i1 = mod(i0 + 1.0 + floor(r2 * 1.999), 3.0);

  vec2 st = uv;
  float z = 1.1 + 0.3 * g * r3 + 0.07 * f;
  st = (st - 0.5) / z + 0.5;
  st += (vec2(r2, r3) - 0.5) * 0.09 * g;

  float band = floor(uv.y * mix(7.0, 30.0, r2));
  float torn = step(0.6, hash(vec2(band, beat)));
  st.x += torn * (hash(vec2(band + 3.1, beat)) - 0.5) * 0.32 * g;

  float off = 0.004 + 0.03 * g * r1;
  vec3 col = vec3(0.0);
  for (int k = 0; k < 3; k++) {
    vec2 o = vec2((float(k) - 1.0) * off * 2.2, 0.0);
    col.r += cityTex(i0, st + o + vec2(off, 0.0), aspect).r;
    col.g += cityTex(i0, st + o, aspect).g;
    col.b += cityTex(i0, st + o - vec2(off, 0.0), aspect).b;
  }
  col /= 3.0;

  // A second frame laid over the first, as when too much arrives at once
  vec2 st2 = (vec2(1.0 - uv.x, uv.y) - 0.5) / (1.25 + 0.2 * r1) + 0.5 + vec2(f * 0.05 * g, 0.0);
  vec3 other = cityTex(i1, st2, aspect);
  col = 1.0 - (1.0 - col) * (1.0 - other * (0.35 + 0.4 * g));

  col *= 1.3;
  col *= 0.88 + 0.12 * sin(uv.y * uRes.y * 1.4);
  col += (hash(uv * uRes + uTime) - 0.5) * 0.16 * g;
  col *= 1.0 + 0.6 * step(0.88, r3) * g;
  col = mix(vec3(dot(col, vec3(0.3, 0.59, 0.11))), col, 0.8);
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
    vec2 move = uPointer * vec2(-0.007, -0.005) + push * 0.0095 + swell * 0.007;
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
    vec3 dark = open < 1.0 ? city(vUv, aspect) * (1.0 - uDark) : vec3(0.0);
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
function createStage(film: HTMLElement, canvas: HTMLCanvasElement, surface: HTMLElement) {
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
    imgC: [u('uImgC0'), u('uImgC1'), u('uImgC2')], pointer: u('uPointer'), time: u('uTime'),
    cityTime: u('uCityTime'), city: u('uCity'), glitch: u('uGlitch'), dark: u('uDark'), reveal: u('uReveal'),
    ring: u('uRing'), mix: u('uMix'), zoomA: u('uZoomA'), zoomB: u('uZoomB'), drops: u('uDrops'),
  };
  gl.uniform1i(u('uA'), 0);
  gl.uniform1i(u('uB'), 1);
  gl.uniform1i(u('uC0'), 2);
  gl.uniform1i(u('uC1'), 3);
  gl.uniform1i(u('uC2'), 4);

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
  const cityFrames: (WebGLTexture | null)[] = [null, null, null];

  /** Everything the film and the slideshow animate. */
  const state = {
    city: 0, glitch: 0, dark: 0, reveal: 3, ring: 0, mix: 0, cityRate: 1,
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
  let nextAmbient = 4;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let last = { x: -1, y: -1, t: 0 };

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
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 2.5);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 2.5);
    if (state.city < 0.5 && t > nextAmbient) {
      drop(0.15 + Math.random() * 0.7, 0.12 + Math.random() * 0.55, 0.75);
      nextAmbient = t + 3.5 + Math.random() * 3.5;
    }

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
    gl.uniform2f(loc.pointer, pointer.x, pointer.y);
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

  const locate = (e: PointerEvent) => {
    const r = film.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: 1 - (e.clientY - r.top) / r.height };
  };
  const onMove = (e: PointerEvent) => {
    if (state.city > 0.5) return;
    const { x, y } = locate(e);
    pointer.tx = x * 2 - 1;
    pointer.ty = y * 2 - 1;
    const t = now();
    const moved = Math.hypot(x - last.x, y - last.y);
    if (moved > 0.07 || (moved > 0.02 && t - last.t > 0.35)) {
      drop(x, y, e.pointerType === 'mouse' ? 0.5 : 0.8);
      last = { x, y, t };
    }
  };
  const onDown = (e: PointerEvent) => {
    if (state.city > 0.5) return;
    const { x, y } = locate(e);
    drop(x, y, 1.25);
  };
  surface.addEventListener('pointermove', onMove, { passive: true });
  surface.addEventListener('pointerdown', onDown, { passive: true });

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
    async loadCity(sources: string[]) {
      const loaded = await Promise.all(sources.slice(0, 3).map(loadImage));
      if (!alive || loaded.length < 3 || loaded.some((img) => !img)) return false;
      loaded.forEach((img, i) => {
        gl.activeTexture(gl.TEXTURE2 + i);
        cityFrames[i] = texture(img!);
        gl.uniform2f(loc.imgC[i], img!.naturalWidth, img!.naturalHeight);
      });
      gl.activeTexture(gl.TEXTURE0);
      return cityFrames.every(Boolean);
    },
    isLive: () => live,
    destroy() {
      alive = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      surface.removeEventListener('pointermove', onMove);
      surface.removeEventListener('pointerdown', onDown);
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
    finish() {
      window.clearTimeout(timer);
      all.forEach((char) => char.classList.add('is-on'));
      setCaret(undefined);
    },
    destroy() {
      window.clearTimeout(timer);
    },
  };
}

/* -- Putting it together --------------------------------------------------------- */
export function initOpening(options: { getLenis: () => Lenis | undefined; film: boolean }) {
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  if (!hero) return;
  const root = document.documentElement;
  const film = hero.querySelector<HTMLElement>('[data-hero-film]')!;
  const canvas = hero.querySelector<HTMLCanvasElement>('[data-hero-canvas]')!;
  const cover = hero.querySelector<HTMLElement>('[data-hero-cover]')!;
  const dropEl = hero.querySelector<SVGElement>('[data-hero-drop]')!;
  const title = hero.querySelector<HTMLElement>('[data-typewriter]')!;
  const arrivals = Array.from(hero.querySelectorAll<HTMLElement>('[data-hero-in]'));
  const ui = hero.querySelector<HTMLElement>('[data-opening-ui]')!;
  const soundButton = hero.querySelector<HTMLButtonElement>('[data-opening-sound]')!;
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

  const stage = createStage(film, canvas, hero);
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
        stage.drop(0.25 + Math.random() * 0.5, 0.3 + Math.random() * 0.4, 1);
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
  const open = (delay = 0.5) => {
    if (opened) return;
    opened = true;
    root.classList.remove('opening-on');
    document.dispatchEvent(new Event('echo:intro-open'));
    options.getLenis()?.start();
    gsap.to(arrivals[0], { opacity: 1, y: 0, duration: 1.6, ease: 'power3.out', delay });
    window.setTimeout(() => {
      if (!alive) return;
      void typewriter.run().then(() => {
        gsap.to(arrivals.slice(1), { opacity: 1, y: 0, duration: 1.6, ease: 'power3.out', delay: 0.25, stagger: 0.15 });
      });
    }, delay * 1000 + 400);
    startSlideshow();
  };

  /* The film ------------------------------------------------------------------- */
  let timeline: gsap.core.Timeline | undefined;
  let phase: 'city' | 'dark' | 'nature' = 'nature';
  let sound = soundIsOn();
  let quietCity: ((seconds?: number) => void) | undefined;

  const reflectSound = () => {
    soundButton.setAttribute('aria-pressed', String(sound));
    soundButton.querySelector('[data-opening-sound-label]')!.textContent = sound ? 'Sound is on' : 'Turn sound on';
  };
  reflectSound();
  listen(soundButton, 'click', async () => {
    sound = !sound;
    reflectSound();
    if (!sound) {
      quietCity?.(0.3);
      quietCity = undefined;
      stopSound();
    } else if (phase === 'city') {
      const quiet = await cityNoise();
      if (sound && phase === 'city' && alive) quietCity = quiet;
      else quiet(0.6);
    } else if (phase === 'nature') {
      void playSoundscape(openingSoundscape);
    }
  });

  const land = () => {
    phase = 'nature';
    gsap.set(dropEl, { opacity: 0 });
    stage?.drop(0.5, 0.5, 1.7);
    if (sound) void playSoundscape(openingSoundscape).then(dropSound);
  };

  const play = async () => {
    try {
      sessionStorage.setItem('echo-opening', '1');
      sessionStorage.setItem('echo-intro', '1');
    } catch {
      /* private mode: the film simply plays again next time */
    }
    options.getLenis()?.stop();
    const s = stage?.state;
    let city: string[] = [];
    try {
      city = JSON.parse(film.dataset.city ?? '[]');
    } catch {
      /* no city frames: open on the landscape */
    }
    const waited = <T,>(promise: Promise<T>, ms: number, fallback: T) =>
      Promise.race([promise, new Promise<T>((resolve) => window.setTimeout(() => resolve(fallback), ms))]);
    const [first, hasCity] = stage
      ? await Promise.all([waited(stage.loadSlide(0), 6000, false), waited(stage.loadCity(city), 4500, false)])
      : [false, false];
    if (!alive) return;

    if (!stage || !s || !first) {
      // No canvas: the photograph simply comes up out of the dark
      gsap.to(cover, { opacity: 0, duration: 2.6, ease: 'power2.inOut', delay: 0.4, onStart: () => open(1.2) });
      return;
    }

    const reach = stage.reach() + 0.62;
    const fall = hero.clientHeight * 0.5;
    timeline = gsap.timeline();
    const tl = timeline;
    let t = 0;
    if (hasCity) {
      phase = 'city';
      Object.assign(s, { city: 1, glitch: 0.45, dark: 0, reveal: -0.4, ring: 0, cityRate: 1 });
      if (sound) void cityNoise().then((quiet) => (phase === 'city' && alive ? (quietCity = quiet) : quiet(0.4)));
      tl.to(cover, { opacity: 0, duration: 0.5, ease: 'none' }, 0)
        .to(s, { glitch: 1, cityRate: 1.9, duration: 3.1, ease: 'power2.in' }, 0)
        // Everything slows, and the light goes
        .add(() => {
          phase = 'dark';
          quietCity?.(1.6);
          quietCity = undefined;
        }, 3.1)
        .to(s, { dark: 1, duration: 1.7, ease: 'power2.in' }, 3.1)
        .to(s, { glitch: 0.12, cityRate: 0.06, duration: 1.7, ease: 'power2.out' }, 3.1);
      t = 5.0;
    } else {
      Object.assign(s, { city: 1, glitch: 0, dark: 1, reveal: -0.4, ring: 0 });
      tl.to(cover, { opacity: 0, duration: 0.4, ease: 'none' }, 0);
      t = 0.9;
    }
    // One drop
    tl.fromTo(
      dropEl,
      { y: -40, opacity: 0, scaleY: 1.5, scaleX: 0.8 },
      { y: fall, opacity: 1, scaleY: 1, scaleX: 1, duration: 0.85, ease: 'power2.in' },
      t,
    )
      .add(land, t + 0.85)
      .set(s, { ring: 1 }, t + 0.85)
      .to(s, { reveal: reach, duration: 3.9, ease: 'power1.inOut' }, t + 0.85)
      .to(s, { ring: 0, duration: 2.6, ease: 'power1.in' }, t + 2.6)
      .to(ui, { autoAlpha: 0, duration: 0.7 }, t + 1.6)
      .add(() => open(0.2), t + 2.3)
      .add(() => {
        s.city = 0;
        s.reveal = 3;
      }, t + 4.9);
  };

  const skip = () => {
    timeline?.kill();
    quietCity?.(0.3);
    quietCity = undefined;
    phase = 'nature';
    gsap.killTweensOf(cover);
    gsap.set(cover, { opacity: 0 });
    gsap.set(dropEl, { opacity: 0 });
    if (stage) Object.assign(stage.state, { city: 0, reveal: 3, ring: 0, dark: 1 });
    if (sound) void playSoundscape(openingSoundscape);
    open(0.1);
  };
  listen(skipButton, 'click', skip);

  if (options.film) {
    void play();
  } else {
    root.classList.remove('opening-on');
    if (stage) void stage.loadSlide(0);
    open(0.7);
  }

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
    if (event.key === 'Escape') endBreath();
  });

  return {
    destroy() {
      alive = false;
      cleanups.forEach((fn) => fn());
      window.clearTimeout(slideTimer);
      slideTween?.kill();
      timeline?.kill();
      breath?.kill();
      quietCity?.(0.3);
      gsap.killTweensOf([cover, dropEl, ui, guide, disc, ring, word, ...arrivals]);
      if (stage) gsap.killTweensOf(stage.state);
      typewriter.destroy();
      stage?.destroy();
      root.classList.remove('opening-on');
    },
  };
}
