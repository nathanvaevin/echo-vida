/**
 * Client behaviour for the whole site.
 *
 * Pages are swapped without a full reload (Astro ClientRouter), so every
 * feature exposes an init function that runs on `astro:page-load` — which
 * also fires on the first visit. Each one is small, independent and safe to
 * run on pages where its markup is absent.
 */
import { initSound } from './sound';
import { initExperience } from './experience';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel));

/* -- Headlines that rise word by word ------------------------------------- */
function initSplit() {
  for (const el of $$('[data-split]:not([data-split-done])')) {
    el.setAttribute('data-split-done', '');
    let i = 0;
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
            const outer = document.createElement('span');
            outer.className = 'w';
            const inner = document.createElement('span');
            inner.style.setProperty('--i', String(i++));
            inner.textContent = part;
            outer.append(inner);
            frag.append(outer);
          }
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE && (child as Element).tagName !== 'BR') {
          walk(child);
        }
      }
    };
    walk(el);
  }
}

/* -- Reveal on scroll ------------------------------------------------------ */
let revealObserver: IntersectionObserver | undefined;
function initReveal() {
  revealObserver?.disconnect();
  const targets = $$('[data-reveal], [data-split]');
  if (reducedMotion() || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-in'));
    return;
  }
  revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        revealObserver?.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.08 },
  );
  const fold = window.innerHeight;
  const first: Element[] = [];
  for (const el of targets) {
    // Anything already on screen when the page opens is revealed straight away;
    // the observer's bottom margin would otherwise hold back the foot of a hero.
    if (el.getBoundingClientRect().top < fold) first.push(el);
    else revealObserver.observe(el);
  }
  const show = () => requestAnimationFrame(() => first.forEach((el) => el.classList.add('is-in')));
  if (document.documentElement.classList.contains('intro-on')) {
    // The opening sequence is covering the page: wait until it starts to lift.
    let shown = false;
    const once = () => {
      if (shown) return;
      shown = true;
      show();
    };
    document.addEventListener('echo:intro-open', once, { once: true });
    window.setTimeout(once, 7000);
  } else {
    show();
  }
}

/* -- Header: transparent over the hero, solid after, hides on the way down -- */
let lastY = 0;
let ticking = false;
function updateHeader() {
  ticking = false;
  const header = document.querySelector<HTMLElement>('[data-header]');
  if (!header) return;
  const y = window.scrollY;
  header.classList.toggle('is-solid', y > 48);
  const menuOpen = document.documentElement.classList.contains('menu-open');
  const hide = y > 520 && y > lastY + 4 && !menuOpen && !header.contains(document.activeElement);
  if (hide) header.classList.add('is-hidden');
  else if (y < lastY - 4 || y <= 520) header.classList.remove('is-hidden');
  lastY = y;
}
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(updateHeader);
}

/* -- Full-screen menu ------------------------------------------------------ */
function setMenu(open: boolean) {
  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const menu = document.querySelector<HTMLElement>('[data-menu]');
  if (!toggle || !menu) return;
  document.documentElement.classList.toggle('menu-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.querySelector('[data-menu-label]')!.textContent = open ? 'Close' : 'Menu';
  menu.inert = !open;
  document.dispatchEvent(new CustomEvent('echo:menu', { detail: open }));
  if (open) menu.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
}
function initMenu() {
  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const menu = document.querySelector<HTMLElement>('[data-menu]');
  if (!toggle || !menu) return;
  setMenu(false);
  toggle.addEventListener('click', () =>
    setMenu(!document.documentElement.classList.contains('menu-open')),
  );
  menu.addEventListener('click', (e) => {
    if ((e.target as Element).closest('a')) setMenu(false);
  });
}

/* -- Sets of items where one is active at a time ---------------------------- */
/* Used by the five dimensions and the human-experience list on the homepage. */
function initSwitchers() {
  for (const group of $$('[data-switch]')) {
    const items = $$('[data-switch-item]', group);
    const panels = $$('[data-switch-panel]', group);
    const activate = (id: string | undefined) => {
      if (!id) return;
      group.dataset.active = id;
      for (const item of items) {
        const on = item.dataset.switchItem === id;
        item.classList.toggle('is-active', on);
        const control = item.matches('button') ? item : item.querySelector('button');
        control?.setAttribute('aria-expanded', String(on));
      }
      for (const panel of panels) panel.classList.toggle('is-active', panel.dataset.switchPanel === id);
    };
    const hover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    for (const item of items) {
      const id = item.dataset.switchItem;
      if (hover) item.addEventListener('pointerenter', () => activate(id));
      item.addEventListener('focusin', () => activate(id));
      item.addEventListener('click', () => activate(id));
    }
    activate(group.dataset.active ?? items[0]?.dataset.switchItem);
  }
}

/* -- Journal filter --------------------------------------------------------- */
function initFilters() {
  for (const bar of $$('[data-filter-bar]')) {
    const scope = document.querySelector<HTMLElement>(bar.dataset.filterBar!);
    if (!scope) continue;
    const buttons = $$<HTMLButtonElement>('button[data-filter]', bar);
    const empty = scope.querySelector<HTMLElement>('[data-filter-empty]');
    const apply = (value: string) => {
      let shown = 0;
      for (const card of $$('[data-type]', scope)) {
        const match = value === 'all' || card.dataset.type === value;
        card.hidden = !match;
        if (match) shown++;
      }
      if (empty) empty.hidden = shown > 0;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === value)));
    };
    buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.filter!)));
  }
}

/* -- Video: nothing is loaded from YouTube until play is pressed ----------- */
function initVideos() {
  for (const el of $$('[data-video]:not([data-video-ready])')) {
    el.setAttribute('data-video-ready', '');
    const button = el.querySelector<HTMLButtonElement>('button');
    button?.addEventListener('click', () => {
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${el.dataset.video}?autoplay=1&rel=0&playsinline=1`;
      iframe.title = el.dataset.title ?? 'Video';
      iframe.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen';
      iframe.allowFullscreen = true;
      iframe.loading = 'lazy';
      el.replaceChildren(iframe);
      el.classList.add('is-playing');
    });
  }
}

/* -- Map: loaded on request -------------------------------------------------- */
function initMap() {
  for (const el of $$('[data-map]:not([data-map-ready])')) {
    el.setAttribute('data-map-ready', '');
    el.querySelector<HTMLButtonElement>('button')?.addEventListener('click', () => {
      const iframe = document.createElement('iframe');
      iframe.src = el.dataset.map!;
      iframe.title = el.dataset.title ?? 'Map';
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'no-referrer';
      el.querySelector('[data-map-frame]')?.replaceChildren(iframe);
      el.classList.add('is-loaded');
    });
  }
}

/* -- Enquiry form ------------------------------------------------------------ */
function initForms() {
  for (const form of $$<HTMLFormElement>('form[data-enquiry]:not([data-ready])')) {
    form.setAttribute('data-ready', '');
    const status = form.querySelector<HTMLElement>('[data-form-status]')!;
    const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    const say = (message: string, state: 'ok' | 'error' | 'info') => {
      status.textContent = message;
      status.dataset.state = state;
      status.hidden = false;
    };
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      // Honeypot: real visitors never fill this field.
      if (data.get('company')) return;
      data.delete('company');
      const endpoint = form.dataset.endpoint;
      if (!endpoint) {
        say(
          'This form is not connected to an inbox yet, so your message has not been sent. (Set PUBLIC_FORM_ENDPOINT to activate it.)',
          'info',
        );
        return;
      }
      submit.disabled = true;
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          body: data,
          headers: { Accept: 'application/json' },
        });
        if (!response.ok) throw new Error(String(response.status));
        form.reset();
        say('Thank you. Your message is on its way, and we will reply as soon as we can.', 'ok');
      } catch {
        say('Something went wrong and your message was not sent. Please try again in a moment.', 'error');
      } finally {
        submit.disabled = false;
      }
    });
  }
}

/* -- Guided breath (Yoga page) ---------------------------------------------- */
let breathTimer: number | undefined;
function initBreath() {
  window.clearTimeout(breathTimer);
  const el = document.querySelector<HTMLElement>('[data-breath]');
  if (!el) return;
  const word = el.querySelector<HTMLElement>('[data-breath-word]')!;
  const button = el.querySelector<HTMLButtonElement>('button')!;
  const phases: [string, number][] = [
    ['Breathe in', 4000],
    ['Hold', 2000],
    ['Breathe out', 6000],
  ];
  let running = false;
  let index = 0;
  const step = () => {
    if (!running) return;
    const [label, ms] = phases[index];
    word.textContent = label;
    el.dataset.phase = String(index);
    el.style.setProperty('--phase-ms', `${ms}ms`);
    index = (index + 1) % phases.length;
    breathTimer = window.setTimeout(step, ms);
  };
  button.addEventListener('click', () => {
    running = !running;
    button.textContent = running ? 'Pause' : 'Begin';
    el.classList.toggle('is-running', running);
    window.clearTimeout(breathTimer);
    if (running) {
      index = 0;
      step();
    } else {
      word.textContent = 'Three slow breaths';
      delete el.dataset.phase;
    }
  });
}

/* -- Lightbox for galleries -------------------------------------------------- */
function initLightbox() {
  const dialog = document.querySelector<HTMLDialogElement>('dialog[data-lightbox]');
  if (!dialog) return;
  const img = dialog.querySelector('img')!;
  const caption = dialog.querySelector<HTMLElement>('[data-lightbox-caption]')!;
  for (const trigger of $$<HTMLButtonElement>('[data-lightbox-src]')) {
    trigger.addEventListener('click', () => {
      img.src = trigger.dataset.lightboxSrc!;
      img.alt = trigger.dataset.lightboxAlt ?? '';
      caption.textContent = trigger.dataset.lightboxCaption ?? '';
      dialog.showModal();
    });
  }
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || (e.target as Element).closest('[data-lightbox-close]')) dialog.close();
  });
}

/* -- Boot ------------------------------------------------------------------- */
document.addEventListener('astro:page-load', () => {
  lastY = window.scrollY;
  initSplit();
  initReveal();
  initMenu();
  initSwitchers();
  initFilters();
  initVideos();
  initMap();
  initForms();
  initBreath();
  initLightbox();
  initSound();
  updateHeader();
  initExperience();
});

window.addEventListener('scroll', onScroll, { passive: true });
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && document.documentElement.classList.contains('menu-open')) {
    setMenu(false);
    document.querySelector<HTMLButtonElement>('[data-menu-toggle]')?.focus();
  }
});
