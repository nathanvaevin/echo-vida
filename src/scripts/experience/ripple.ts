/**
 * The echo: a photograph that behaves like the surface of still water.
 *
 * Any element marked `data-ripple` that contains an <img> gets a WebGL canvas
 * laid over that image. The picture breathes slowly, mist drifts across it,
 * and the pointer leaves rings that travel outward and fade. Nothing here is
 * required: without WebGL the plain image simply stays as it is.
 */

const MAX_DROPS = 8;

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
uniform sampler2D uTex;
uniform vec2 uRes;
uniform vec2 uImg;
uniform vec2 uFocus;
uniform vec2 uPointer;
uniform float uTime;
uniform float uIntro;
uniform float uMist;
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

void main() {
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2(vUv.x * aspect, vUv.y);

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

  // A slow swell, so the image is never quite still
  vec2 swell = vec2(fbm(p * 1.5 + vec2(uTime * 0.05, 0.0)), fbm(p * 1.5 + vec2(4.2, uTime * 0.04))) - 0.5;

  vec2 st = vUv;
  float zoom = 1.05 + 0.1 * (1.0 - uIntro);
  st = (st - 0.5) / zoom + 0.5;
  st += uPointer * vec2(-0.007, -0.005);
  st += push * 0.0095 + swell * 0.007;

  // object-fit: cover, honouring the image's focal point
  float ri = uImg.x / uImg.y;
  vec2 s = aspect > ri ? vec2(1.0, ri / aspect) : vec2(aspect / ri, 1.0);
  vec3 col = texture2D(uTex, st * s + (1.0 - s) * uFocus).rgb;

  col += crest * 0.055;

  // Drifting mist through the middle of the frame
  float mist = fbm(vec2(p.x * 1.1 - uTime * 0.018, p.y * 2.3 + uTime * 0.006));
  float band = smoothstep(0.08, 0.5, vUv.y) * smoothstep(0.98, 0.5, vUv.y);
  col = mix(col, vec3(0.84, 0.81, 0.77), smoothstep(0.42, 0.92, mist) * band * uMist);

  col *= mix(0.35, 1.0, uIntro);
  gl_FragColor = vec4(col, 1.0);
}`;

type Instance = {
  host: HTMLElement;
  start: (burst?: boolean) => void;
  drop: (x: number, y: number, strength: number) => void;
  destroy: () => void;
};

let instances: Instance[] = [];

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function create(host: HTMLElement): Instance | undefined {
  const img = host.querySelector('img');
  if (!img) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'ripple';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'default' });
  if (!gl) return;

  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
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

  const u = (name: string) => gl.getUniformLocation(program, name);
  const uRes = u('uRes');
  const uImg = u('uImg');
  const uFocus = u('uFocus');
  const uPointer = u('uPointer');
  const uTime = u('uTime');
  const uIntro = u('uIntro');
  const uMist = u('uMist');
  const uDrops = u('uDrops');

  host.append(canvas);

  const drops = new Float32Array(MAX_DROPS * 4);
  let dropIndex = 0;
  const t0 = performance.now();
  const now = () => (performance.now() - t0) / 1000;
  const drop = (x: number, y: number, strength: number) => {
    drops.set([x, y, now(), strength], dropIndex * 4);
    dropIndex = (dropIndex + 1) % MAX_DROPS;
  };

  let textured = false;
  let started = false;
  let visible = false;
  let alive = true;
  let frame = 0;
  let intro = 0;
  let nextAmbient = 3;
  let live = false;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let last = { x: -1, y: -1, t: 0 };

  const upload = async () => {
    if (!img.complete || !img.naturalWidth) {
      await new Promise<void>((resolve) => img.addEventListener('load', () => resolve(), { once: true }));
    }
    try {
      await img.decode();
    } catch {
      /* decode() can reject for an image already painted; the upload below still works */
    }
    if (!alive) return;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    try {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    } catch {
      return;
    }
    gl.uniform2f(uImg, img.naturalWidth, img.naturalHeight);
    const [fx = '50%', fy = '50%'] = getComputedStyle(img).objectPosition.split(' ');
    gl.uniform2f(uFocus, parseFloat(fx) / 100 || 0, 1 - (parseFloat(fy) / 100 || 0));
    gl.uniform1f(uMist, Number(host.dataset.ripple) || 0.3);
    textured = true;
    schedule();
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round(host.clientWidth * dpr));
    const h = Math.max(1, Math.round(host.clientHeight * dpr));
    if (canvas.width === w && canvas.height === h) return;
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
    gl.uniform2f(uRes, w, h);
  };

  let previous = 0;
  const render = () => {
    frame = 0;
    if (!alive || !textured || !started || !visible || document.hidden) return;
    const t = now();
    const dt = Math.min(0.05, t - previous);
    previous = t;
    resize();

    if (intro < 1) intro = Math.min(1, intro + dt / 2.6);
    const eased = 1 - Math.pow(1 - intro, 3);
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 2.5);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 2.5);

    if (t > nextAmbient) {
      drop(0.15 + Math.random() * 0.7, 0.12 + Math.random() * 0.55, 0.75);
      nextAmbient = t + 3.5 + Math.random() * 3.5;
    }

    gl.uniform1f(uTime, t);
    gl.uniform1f(uIntro, eased);
    gl.uniform2f(uPointer, pointer.x, pointer.y);
    gl.uniform4fv(uDrops, drops);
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

  // The canvas sits under text and shading, so listen on the whole section.
  const surface = host.closest<HTMLElement>('section') ?? host;
  const locate = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: 1 - (e.clientY - r.top) / r.height };
  };
  const onMove = (e: PointerEvent) => {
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
    const { x, y } = locate(e);
    drop(x, y, 1.25);
  };
  surface.addEventListener('pointermove', onMove, { passive: true });
  surface.addEventListener('pointerdown', onDown, { passive: true });

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) {
      if (!host.hasAttribute('data-ripple-wait')) started = true;
      previous = now();
      schedule();
    }
  });
  observer.observe(host);
  const onVisibility = () => {
    previous = now();
    schedule();
  };
  document.addEventListener('visibilitychange', onVisibility);

  resize();
  void upload();

  return {
    host,
    drop(x, y, strength) {
      drop(x, y, strength);
      schedule();
    },
    start(burst = false) {
      started = true;
      previous = now();
      if (burst) drop(0.5, 0.5, 1.7);
      schedule();
    },
    destroy() {
      alive = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      surface.removeEventListener('pointermove', onMove);
      surface.removeEventListener('pointerdown', onDown);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.remove();
    },
  };
}

export function initRipples() {
  destroyRipples();
  for (const host of document.querySelectorAll<HTMLElement>('[data-ripple]')) {
    const instance = create(host);
    if (instance) instances.push(instance);
  }
}

/** Lets images held back for the opening sequence begin, with one large ring. */
export function startRipples(burst = false) {
  for (const instance of instances) {
    if (!instance.host.hasAttribute('data-ripple-wait')) continue;
    instance.host.removeAttribute('data-ripple-wait');
    instance.start(burst);
  }
}

/**
 * Lets one drop fall on a living image inside `scope`. `x` and `y` run from 0
 * to 1 across the image, measured from its left and its top.
 */
export function rippleDrop(scope: Element, x: number, y: number, strength = 1.5) {
  for (const instance of instances) {
    if (scope.contains(instance.host)) instance.drop(x, 1 - y, strength);
  }
}

export function destroyRipples() {
  instances.forEach((instance) => instance.destroy());
  instances = [];
}
