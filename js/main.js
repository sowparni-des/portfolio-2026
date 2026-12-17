/* sowparni portfolio: main.js
   Minimal JS (design.md §11): loader, menus, current-section highlight,
   scroll cue. Later steps add copy-to-clipboard, About row, card transitions. */

(() => {
  'use strict';

  /* Feature flags ---------------------------------------------------------- */
  const SHOW_SIDE_QUESTS = false; // design.md §2: not in v1

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = window.matchMedia('(min-width: 768px)');

  const storage = {
    get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* private mode */ } },
  };

  /* Side Quests ------------------------------------------------------------ */
  if (SHOW_SIDE_QUESTS) {
    document.querySelectorAll('[data-flag="side-quests"]').forEach((el) => { el.hidden = false; });
  }

  /* Loader (§6 Loader) ------------------------------------------------------
     Three doodles swap places every ~400ms. Stays at least 2s, at most 4s,
     click to skip, shown once per visitor. */
  const loader = document.getElementById('loader');
  const main = document.getElementById('main');
  const header = document.getElementById('site-header');
  const cue = document.getElementById('scroll-cue');

  function setPageInert(on) {
    [main, header, cue].forEach((el) => { if (el) el.inert = on; });
  }

  if (loader && root.classList.contains('is-loading')) {
    setPageInert(true);
    const MIN_MS = 2000;
    const MAX_MS = 4000;
    const SWAP_MS = 400;
    const start = performance.now();
    const icons = loader.querySelector('.loader__icons');
    let swapTimer = null;
    let done = false;

    // Shuffle positions with a quick slide (FLIP), unless reduced motion.
    function swap() {
      const items = Array.from(icons.children);
      const before = new Map(items.map((el) => [el, el.getBoundingClientRect().left]));
      let order = items.slice();
      do { order.sort(() => Math.random() - 0.5); }
      while (order.every((el, i) => el === items[i]));
      order.forEach((el) => icons.appendChild(el));
      order.forEach((el) => {
        const dx = before.get(el) - el.getBoundingClientRect().left;
        el.animate([{ transform: `translateX(${dx}px)` }, { transform: 'translateX(0)' }],
          { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
      });
    }

    if (!reduceMotion.matches) swapTimer = setInterval(swap, SWAP_MS);

    function finish() {
      if (done) return;
      done = true;
      clearInterval(swapTimer);
      storage.set('sp-loader-seen', '1');
      loader.classList.add('is-leaving');
      root.classList.remove('is-loading');
      root.classList.add('is-ready');
      setPageInert(false);
      setTimeout(() => loader.remove(), 450);
    }

    const ready = new Promise((resolve) => {
      if (document.readyState === 'complete') resolve();
      else window.addEventListener('load', resolve, { once: true });
    });

    ready.then(() => {
      const wait = Math.max(0, MIN_MS - (performance.now() - start));
      setTimeout(finish, wait);
    });
    setTimeout(finish, MAX_MS);
    loader.addEventListener('click', finish);
  } else if (loader) {
    loader.remove();
  }

  /* Menus (§6 Header & menu) ------------------------------------------------
     Mobile: [menu ♥] opens the panel. Desktop: "work" opens the projects list.
     Close on outside click, item click, Esc, or switching layout. */
  const backdrop = document.getElementById('menu-backdrop');
  const menuButton = document.querySelector('.menu-button');
  const mobileMenu = document.getElementById('mobile-menu');
  const workButton = document.querySelector('.nav__links [aria-controls="work-menu"]');
  const workMenu = document.getElementById('work-menu');

  let open = null; // { button, panel }

  function closeMenu({ returnFocus = false } = {}) {
    if (!open) return;
    const { button, panel } = open;
    button.setAttribute('aria-expanded', 'false');
    panel.hidden = true;
    backdrop.hidden = true;
    root.classList.remove('menu-open');
    open = null;
    if (returnFocus) button.focus();
  }

  function openMenu(button, panel) {
    closeMenu();
    button.setAttribute('aria-expanded', 'true');
    panel.hidden = false;
    backdrop.hidden = false;
    root.classList.add('menu-open');
    open = { button, panel };
    const first = panel.querySelector('a, button');
    if (first) first.focus({ preventScroll: true });
  }

  function toggle(button, panel) {
    if (open && open.panel === panel) closeMenu({ returnFocus: true });
    else openMenu(button, panel);
  }

  if (menuButton && mobileMenu) menuButton.addEventListener('click', () => toggle(menuButton, mobileMenu));
  if (workButton && workMenu) workButton.addEventListener('click', () => toggle(workButton, workMenu));

  backdrop.addEventListener('click', () => closeMenu());

  [mobileMenu, workMenu].forEach((panel) => {
    if (!panel) return;
    panel.addEventListener('click', (e) => { if (e.target.closest('a')) closeMenu(); });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) closeMenu({ returnFocus: true });
  });

  desktop.addEventListener('change', () => closeMenu());

  /* Current section: lime highlight follows the slide in view (§6b) -------- */
  const slides = Array.from(document.querySelectorAll('main .slide'));
  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-section]'));

  function sectionFor(slide) {
    const id = slide.id;
    if (id.startsWith('work-')) return 'work';
    if (id === 'about' || id === 'career' || id === 'currently') return 'about';
    if (id === 'side-quests') return 'side-quests';
    return null; // hero, contact: nothing highlighted
  }

  let current = null;

  function setCurrent(slide) {
    current = slide;
    const section = sectionFor(slide);
    navLinks.forEach((link) => {
      const on = link.dataset.section === section;
      link.classList.toggle('is-current', on);
      if (on) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    if (cue) cue.classList.toggle('is-hidden', slide === visibleSlides().at(-1));
  }

  function visibleSlides() { return slides.filter((s) => !s.hidden); }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) setCurrent(entry.target);
    });
  }, { threshold: 0.55 });

  slides.forEach((s) => observer.observe(s));

  /* Scroll cue: moves one slide down ---------------------------------------- */
  if (cue) {
    cue.addEventListener('click', () => {
      const list = visibleSlides();
      const i = list.indexOf(current || list[0]);
      const next = list[Math.min(i + 1, list.length - 1)];
      next.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    });
  }
})();
