/* sowparni portfolio: main.js
   Minimal JS (design.md §11): loader, menus, current-section highlight,
   scroll cue, About row, copy email. Step 4 adds the slide and card transitions. */

(() => {
  'use strict';

  /* Feature flags ---------------------------------------------------------- */
  const SHOW_SIDE_QUESTS = false; // design.md §2: not in v1

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = window.matchMedia('(min-width: 768px)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  // Where "loader seen" is remembered: set by LOADER_MEMORY in index.html's <head>
  const loaderStore = () => (root.dataset.loaderMemory === 'visitor' ? localStorage : sessionStorage);
  const storage = {
    set(key, value) { try { loaderStore().setItem(key, value); } catch (e) { /* private mode */ } },
  };

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  /* Side Quests ------------------------------------------------------------ */
  if (SHOW_SIDE_QUESTS) {
    document.querySelectorAll('[data-flag="side-quests"]').forEach((el) => { el.hidden = false; });
  }

  /* Loader (§6 Loader, timing from the reference video) ---------------------
     "welcome to my corner of the internet!" types out (~40ms a letter, ~1.5s)
     while the three doodles swap places instantly every ~630ms.
     Leaves once the page has loaded, the line is typed and the visitor has seen
     a few swaps (about 3.2s), at most 4.5s. Click to skip.
     Shown once per tab session or once per visitor: see LOADER_MEMORY in index.html. */
  const LOADER = {
    typeStartMs: 70,
    typeStepMs: 40,       // average per letter (20% quicker than the reference)
    typeJitterMs: 16,     // ± a little unevenness, like typing
    swapEveryMs: 630,     // doodles swap from the start, alongside the typing
    minMs: 3150,          // = 5 swap beats
    maxMs: 4500,
    reducedMotionMs: 1500,
  };

  const loader = document.getElementById('loader');
  const main = document.getElementById('main');
  const header = document.getElementById('site-header');
  const cue = document.getElementById('scroll-cue');

  function setPageInert(on) {
    [main, header, cue].forEach((el) => { if (el) el.inert = on; });
  }

  if (loader && root.classList.contains('is-loading')) {
    setPageInert(true);
    const icons = loader.querySelector('.loader__icons');
    const textEl = loader.querySelector('.loader__text');
    let done = false;

    // Split the line into letters that take up space but start invisible,
    // so the wrapping never jumps while it types.
    const message = textEl.textContent.trim().replace(/\s+/g, ' ');
    textEl.textContent = '';
    textEl.setAttribute('aria-label', message);
    const letters = Array.from(message).map((ch) => {
      const span = document.createElement('span');
      span.className = 'loader__letter';
      span.textContent = ch;
      span.setAttribute('aria-hidden', 'true');
      textEl.appendChild(span);
      return span;
    });

    function swap() {
      const items = Array.from(icons.children);
      let order;
      do { order = items.slice().sort(() => Math.random() - 0.5); }
      while (order.every((el, i) => el === items[i]));
      order.forEach((el) => icons.appendChild(el));
    }

    function finish() {
      if (done) return;
      done = true;
      letters.forEach((l) => l.classList.add('is-typed'));
      storage.set('sp-loader-seen', '1');
      loader.classList.add('is-leaving');
      root.classList.remove('is-loading');
      root.classList.add('is-ready');
      setPageInert(false);
      setTimeout(() => loader.remove(), 450);
    }

    const pageLoaded = new Promise((resolve) => {
      if (document.readyState === 'complete') resolve();
      else window.addEventListener('load', resolve, { once: true });
    });

    async function type() {
      await wait(LOADER.typeStartMs);
      for (const letter of letters) {
        if (done) return;
        letter.classList.add('is-typed');
        await wait(LOADER.typeStepMs + (Math.random() * 2 - 1) * LOADER.typeJitterMs);
      }
    }

    async function run() {
      if (reduceMotion.matches) {
        letters.forEach((l) => l.classList.add('is-typed'));
        await Promise.all([pageLoaded, wait(LOADER.reducedMotionMs)]);
        finish();
        return;
      }
      // Start once Compagnon is ready, so no letter appears in a fallback font
      if (document.fonts && document.fonts.load) {
        await Promise.race([document.fonts.load('16px Compagnon'), wait(1000)]).catch(() => {});
      }
      if (done) return;
      const start = performance.now();
      let typed = false;
      let loaded = false;
      type().then(() => { typed = true; });
      pageLoaded.then(() => { loaded = true; });
      // Leave on a swap beat, so the doodles never jump just as it fades
      while (!done) {
        await wait(LOADER.swapEveryMs);
        if (done) return;
        if (typed && loaded && performance.now() - start >= LOADER.minMs) { finish(); return; }
        swap();
      }
    }

    run();
    setTimeout(finish, LOADER.maxMs);
    loader.addEventListener('click', finish);
  } else if (loader) {
    loader.remove();
  }

  /* Menus (§6 Header & menu) ------------------------------------------------
     Mobile: [menu ♥] opens the panel (fades, heart turns).
     Desktop: "work" opens the projects list on hover, or on click / Enter.
     Close on outside click, item click, Esc, pointer leaving, or layout switch. */
  const backdrop = document.getElementById('menu-backdrop');
  const menuButton = document.querySelector('.menu-button');
  const mobileMenu = document.getElementById('mobile-menu');
  const workItem = document.querySelector('.nav__work');
  const workButton = workItem && workItem.querySelector('button');
  const workMenu = document.getElementById('work-menu');

  let open = null; // { button, panel }

  function closeMenu({ returnFocus = false } = {}) {
    if (!open) return;
    const { button, panel } = open;
    button.setAttribute('aria-expanded', 'false');
    panel.classList.remove('is-open');
    panel.inert = true;
    backdrop.classList.remove('is-open');
    root.classList.remove('menu-open', 'scroll-lock');
    open = null;
    if (returnFocus) button.focus();
  }

  function openMenu(button, panel, { focus = true, lockScroll = false } = {}) {
    if (open && open.panel === panel) return;
    closeMenu();
    button.setAttribute('aria-expanded', 'true');
    panel.inert = false;
    panel.classList.add('is-open');
    backdrop.classList.add('is-open');
    root.classList.add('menu-open');
    if (lockScroll) root.classList.add('scroll-lock');
    open = { button, panel };
    if (focus) {
      const first = panel.querySelector('a, button');
      if (first) first.focus({ preventScroll: true });
    }
  }

  // Mobile
  if (menuButton && mobileMenu) {
    menuButton.addEventListener('click', () => {
      if (open && open.panel === mobileMenu) closeMenu();
      else openMenu(menuButton, mobileMenu, { focus: false, lockScroll: true });
    });
  }

  // Desktop work menu: hover with a short grace period to cross the gap
  if (workButton && workMenu) {
    let closeTimer = null;
    const cancelClose = () => { clearTimeout(closeTimer); closeTimer = null; };
    const scheduleClose = () => {
      cancelClose();
      closeTimer = setTimeout(() => { if (open && open.panel === workMenu) closeMenu(); }, 110);
    };

    [workItem, workMenu].forEach((el) => {
      el.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse' || !finePointer.matches || !desktop.matches) return;
        cancelClose();
        openMenu(workButton, workMenu, { focus: false });
      });
      el.addEventListener('pointerleave', (e) => {
        if (e.pointerType !== 'mouse') return;
        scheduleClose();
      });
    });

    // Click (or Enter): go to the first project card, cult.fit
    workButton.addEventListener('click', () => {
      cancelClose();
      closeMenu();
      const first = document.getElementById('work-cult-fit');
      if (first) {
        startJump();
        first.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      }
      else location.href = '/#work-cult-fit';     // case study pages: back to the cards
    });

    // Keyboard: arrow down opens the project list and moves into it
    workButton.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowDown') return;
      e.preventDefault();
      openMenu(workButton, workMenu, { focus: true });
    });

    // Tabbing out of the list closes it
    workMenu.addEventListener('focusout', (e) => {
      if (!workMenu.contains(e.relatedTarget) && e.relatedTarget !== workButton) closeMenu();
    });
  }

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

  const visibleSlides = () => slides.filter((s) => !s.hidden);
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

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => { if (entry.isIntersecting) setCurrent(entry.target); });
  }, { threshold: 0.55 });

  slides.forEach((s) => observer.observe(s));

  /* Slide headings: mark the slide in view with .is-here so its heading fades
     in from a blur; unmark it once it's fully off screen, so the heading plays
     again on the next visit. The work stage counts as one slide (its intro
     text stays while the case files move). */
  const headingHosts = Array.from(document.querySelectorAll('main > .slide, main > .work-stage'));
  const headingObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const host = entry.target;
      const here = host.classList.contains('is-here');
      if (entry.intersectionRatio >= 0.55 || (host.classList.contains('work-stage') && entry.intersectionRect.height >= window.innerHeight * 0.55)) {
        if (!here) { host.classList.add('is-here'); host.dispatchEvent(new CustomEvent('slide:enter')); }
      } else if (entry.intersectionRatio < 0.02 && here) {   // gone (edge-touching counts as gone)
        host.classList.remove('is-here');
        host.dispatchEvent(new CustomEvent('slide:leave'));
      }
    });
  }, { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.55, 0.7, 0.85, 1] });
  headingHosts.forEach((host) => headingObserver.observe(host));

  /* Slide-to-slide blur: fallback for browsers without CSS scroll-driven
     animations (the CSS does it everywhere else). Same rule: the arriving slide
     sharpens as it settles, the leaving slide blurs and fades. */
  const cssScrollTimelines = window.CSS && CSS.supports && CSS.supports('animation-timeline: view()');
  if (!cssScrollTimelines && !reduceMotion.matches) {
    const BLUR = parseFloat(getComputedStyle(root).getPropertyValue('--transition-blur-max')) || 10;
    const FADE = parseFloat(getComputedStyle(root).getPropertyValue('--slide-fade')) || 0.7;
    const plain = Array.from(document.querySelectorAll('main > .slide'));
    const pin = document.querySelector('.work-stage__pin');
    const stage = document.querySelector('.work-stage');
    const clamp = (x) => Math.max(0, Math.min(1, x));
    const last = new Map();
    const SETTLED = 0.12;                     // same no-filter zone as the CSS keyframes
    const apply = (el, raw) => {              // raw: 0 = in place, 1 = a full screen away
      const amount = clamp((raw - SETTLED) / (1 - SETTLED));
      const key = Math.round(amount * 100);
      if (last.get(el) === key) return;
      last.set(el, key);
      el.style.filter = key ? `blur(${(BLUR * amount).toFixed(2)}px)` : '';
      el.style.opacity = key ? (1 - (1 - FADE) * amount).toFixed(3) : '';
    };
    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      plain.forEach((s) => {
        if (s.hidden) return;
        const r = s.getBoundingClientRect();
        const arriving = clamp(r.top / vh);           // 1 = just below the screen, 0 = in place
        const leaving = clamp(-r.top / vh);           // 0 = in place, 1 = gone above
        apply(s, r.top > 0 ? arriving : leaving);
      });
      if (pin && stage) {
        const r = stage.getBoundingClientRect();
        const arriving = clamp(r.top / vh);
        const leaving = clamp((vh - r.bottom) / vh);
        apply(pin, r.top > 0 ? arriving : leaving);
      }
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* Scroll cue: moves one slide down ---------------------------------------- */
  if (cue) {
    cue.addEventListener('click', () => {
      const list = visibleSlides();
      const i = list.indexOf(current || list[0]);
      const next = list[Math.min(i + 1, list.length - 1)];
      next.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    });
  }
  /* Work cards: scale down on screens smaller than the Figma frames ---------
     Mobile frame 375×812, desktop 760 tall. Uses a slide's height (100svh). */
  const firstSlide = document.querySelector('main .slide');
  function fitCards() {
    if (!firstSlide) return;
    const h = firstSlide.offsetHeight;
    const w = window.innerWidth;
    const fit = desktop.matches ? Math.min(1, h / 760) : Math.min(1, h / 812, w / 375);
    root.style.setProperty('--card-fit', fit.toFixed(4));
  }
  fitCards();
  window.addEventListener('resize', fitCards);
  desktop.addEventListener('change', fitCards);

  /* Work: case-file sweep between the three snap stops (§6b) ----------------
     The stops are empty full-screen sections the page snaps to; the cards live
     in one pinned layer. Reaching stop i makes card i active; cards before it
     are "gone" (off to the top left), cards after it are "waiting" (bottom right).
     Only the two cards involved in a move animate; others jump without moving. */
  const workCards = Array.from(document.querySelectorAll('.work-stage .card'));
  const workStops = Array.from(document.querySelectorAll('.work-stop'));
  let activeCard = 0;

  function stateFor(k, i) { return k < i ? 'is-gone' : (k === i ? 'is-active' : 'is-waiting'); }

  function showCard(i, { animate = true } = {}) {
    if (i === activeCard && animate) return;
    const from = activeCard;
    workCards.forEach((card, k) => {
      const involved = animate && (k === i || k === from);
      if (!involved) card.classList.add('no-anim');
      card.classList.remove('is-gone', 'is-active', 'is-waiting');
      card.classList.add(stateFor(k, i));
      card.inert = k !== i;
      if (involved && k === i) {
        card.classList.add('is-moving');
        setTimeout(() => card.classList.remove('is-moving'), 1100);
      }
    });
    // Let the jumps land before transitions come back on
    requestAnimationFrame(() => requestAnimationFrame(() =>
      workCards.forEach((card) => card.classList.remove('no-anim'))));
    activeCard = i;
  }

  /* Menu jumps: when a menu link, the logo or "work" moves the page several
     slides at once, the page flies past the card stops. Don't play the sweep
     for each stop on the way; once the scroll ends, set the cards to match
     where the visitor landed, without animating. */
  const workStage = document.querySelector('.work-stage');
  let jumping = false;
  let jumpTimer = null;

  function syncCardsToPosition() {
    if (!workStage || !workCards.length) return;
    const top = workStage.getBoundingClientRect().top;
    const screen = workStops[0].offsetHeight || window.innerHeight;
    const i = Math.max(0, Math.min(workCards.length - 1, Math.round(-top / screen)));
    showCard(i, { animate: false });
  }

  function endJump() {
    if (!jumping) return;
    jumping = false;
    clearTimeout(jumpTimer);
    window.removeEventListener('scroll', onJumpScroll);
    syncCardsToPosition();
  }

  function onJumpScroll() {
    clearTimeout(jumpTimer);
    jumpTimer = setTimeout(endJump, 160);            // no scrolling for 160ms = landed
  }

  function startJump() {
    jumping = true;
    window.addEventListener('scroll', onJumpScroll, { passive: true });
    clearTimeout(jumpTimer);
    jumpTimer = setTimeout(endJump, 2500);           // safety net
  }

  if ('onscrollend' in window) window.addEventListener('scrollend', endJump);

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (link && link.getAttribute('href').length > 1) startJump();
  }, true);

  if (workCards.length && workStops.length) {
    showCard(0, { animate: false });
    let firstReading = true;
    const stopObserver = new IntersectionObserver((entries) => {
      if (jumping) return;                            // menu jump: sync at the end instead
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const i = Number(entry.target.dataset.card);
        showCard(i, { animate: !firstReading });
      });
      firstReading = false;
    }, { threshold: 0.5 });
    workStops.forEach((stop) => stopObserver.observe(stop));
  }

  /* About (§6 About) ---------------------------------------------------------
     The strip slides in once when the slide arrives, the video plays only while
     it's on screen, and the row can be dragged sideways with a mouse. */
  const about = document.getElementById('about');
  const aboutScroller = about && about.querySelector('.about__scroller');
  const aboutVideo = about && about.querySelector('.about__video');

  // One-time sequence when About first comes into view (CSS does the fades):
  // the heading fades in, then the strip, then a pause to read, then the row
  // glides gently right to left and stays put. Any touch, drag, wheel or key on
  // the row stops the glide, so the visitor is always in control.
  const ABOUT = {
    glideDelayMs: 585,    // glide starts when the strip's 1.25s fade is 95% visible
    glideMs: 3600,
  };
  let glided = false;
  function glideStrip() {
    if (glided || !aboutScroller || reduceMotion.matches) return;
    glided = true;
    let stopped = false;
    const stop = () => { stopped = true; };
    ['pointerdown', 'wheel', 'touchstart', 'keydown'].forEach((type) =>
      aboutScroller.addEventListener(type, stop, { once: true, passive: true }));
    const easeInOutSine = (x) => -(Math.cos(Math.PI * x) - 1) / 2;
    setTimeout(() => {
      if (stopped) return;
      const from = aboutScroller.scrollLeft;
      const to = aboutScroller.scrollWidth - aboutScroller.clientWidth;
      if (to <= from) return;
      let start = null;
      const step = (now) => {
        if (stopped) return;
        if (start === null) start = now;
        const p = Math.min(1, (now - start) / ABOUT.glideMs);
        aboutScroller.scrollLeft = from + (to - from) * easeInOutSine(p);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, ABOUT.glideDelayMs);
  }

  /* Headings type out like the loader, once per page visit ----------------
     Each .slide-heading is split into letter spans once (screen readers get the
     whole line as its label). The first time its slide arrives, the letters
     type in; when the last one lands, the slide gets .is-typed (its content
     fades in, CSS) and a "slide:typed" event. After that the heading and
     content simply stay. If the visitor leaves mid-way, it starts over next
     time. The hero waits for the loader to finish. */
  const pageReady = new Promise((resolve) => {
    if (root.classList.contains('is-ready')) { resolve(); return; }
    new MutationObserver((_, obs) => {
      if (root.classList.contains('is-ready')) { obs.disconnect(); resolve(); }
    }).observe(root, { attributes: true, attributeFilter: ['class'] });
  });

  function splitIntoLetters(el) {
    const letters = [];
    const label = Array.from(el.childNodes).map((n) => n.textContent.trim()).filter(Boolean).join(' ');
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          Array.from(child.textContent).forEach((ch) => {
            const span = document.createElement('span');
            span.className = 'tw-letter';
            span.setAttribute('aria-hidden', 'true');
            span.textContent = ch;
            frag.appendChild(span);
            letters.push(span);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          walk(child);
        }
      });
    };
    walk(el);
    el.setAttribute('aria-label', label);
    el.style.visibility = 'visible';                 // the letters control what shows now
    return letters;
  }

  document.querySelectorAll('main .slide-heading').forEach((heading) => {
    const host = heading.closest('.work-stage') || heading.closest('.slide');
    if (!host) return;
    const letters = splitIntoLetters(heading);
    let run = 0;
    let done = false;

    host.addEventListener('slide:enter', async () => {
      if (done) return;
      const mine = ++run;
      letters.forEach((l) => l.classList.remove('is-typed'));
      host.classList.remove('is-typed');
      await pageReady;
      if (mine !== run) return;
      if (reduceMotion.matches) {
        letters.forEach((l) => l.classList.add('is-typed'));
      } else {
        await wait(150);
        for (const letter of letters) {
          if (mine !== run) return;                  // left the slide mid-way
          letter.classList.add('is-typed');
          await wait(LOADER.typeStepMs + (Math.random() * 2 - 1) * LOADER.typeJitterMs);
        }
      }
      if (mine !== run) return;
      done = true;
      host.classList.add('is-typed');
      host.dispatchEvent(new CustomEvent('slide:typed'));
    });

    host.addEventListener('slide:leave', () => {
      if (done) return;                            // typed once: it stays
      run += 1;
      letters.forEach((l) => l.classList.remove('is-typed'));
      host.classList.remove('is-typed');
    });
  });

  // About: the first time its heading finishes typing, the strip fades in
  // (1.25s) and then glides. After that it stays where the visitor left it.
  if (about) {
    about.addEventListener('slide:typed', () => {
      if (about.classList.contains('strip-shown')) return;
      about.classList.add('strip-shown');
      glideStrip();
    });
  }

  if (about) {
    const aboutObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          about.classList.add('is-in');
          if (aboutVideo && !reduceMotion.matches) aboutVideo.play().catch(() => {});
        } else if (aboutVideo) {
          aboutVideo.pause();
        }
      });
    }, { threshold: 0.4 });
    aboutObserver.observe(about);
  }

  if (aboutScroller) {
    let drag = null;
    aboutScroller.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      drag = { x: e.clientX, left: aboutScroller.scrollLeft, moved: false };
      aboutScroller.setPointerCapture(e.pointerId);
    });
    aboutScroller.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 3) { drag.moved = true; aboutScroller.classList.add('is-dragging'); }
      aboutScroller.scrollLeft = drag.left - dx;
    });
    const endDrag = () => { drag = null; aboutScroller.classList.remove('is-dragging'); };
    aboutScroller.addEventListener('pointerup', endDrag);
    aboutScroller.addEventListener('pointercancel', endDrag);
  }

  /* Contact: copy email (§6 Contact) ---------------------------------------- */
  document.querySelectorAll('[data-copy]').forEach((button) => {
    const label = button.querySelector('.contact__action-label');
    const status = button.parentElement.querySelector('.contact__status');
    let timer = null;
    button.addEventListener('click', async () => {
      const text = button.dataset.copy;
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
        // Fallback for browsers without the clipboard API
        const field = document.createElement('textarea');
        field.value = text;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.appendChild(field);
        field.select();
        try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        field.remove();
      }
      label.textContent = ok ? 'copied!' : 'press ctrl+c';
      if (status) status.textContent = ok ? 'email copied' : '';
      clearTimeout(timer);
      timer = setTimeout(() => { label.textContent = 'copy'; if (status) status.textContent = ''; }, 1800);
    });
  });

  /* Case study pages: the nav hides while you scroll down and slides back
     in as soon as you scroll up a little. It stays put while a menu is open
     and at the very top of the page. */
  const caseHeader = document.querySelector('.case-header');
  if (caseHeader) {
    const TOLERANCE = 6;          // px of travel before it reacts
    let lastY = Math.max(0, window.scrollY);
    let ticking = false;

    const update = () => {
      ticking = false;
      const y = Math.max(0, window.scrollY);
      if (root.classList.contains('menu-open')) { lastY = y; return; }
      caseHeader.classList.toggle('is-floating', y > 10);
      if (y <= caseHeader.offsetHeight) {
        caseHeader.classList.remove('is-hidden');
      } else if (y > lastY + TOLERANCE) {
        caseHeader.classList.add('is-hidden');
      } else if (y < lastY - TOLERANCE) {
        caseHeader.classList.remove('is-hidden');
      }
      if (Math.abs(y - lastY) > TOLERANCE) lastY = y;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    // Keyboard users tabbing into the nav always get it back
    caseHeader.addEventListener('focusin', () => caseHeader.classList.remove('is-hidden'));
    update();
  }
})();
