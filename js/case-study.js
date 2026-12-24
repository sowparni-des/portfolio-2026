/* Case study pages (design.md §7). Runs alongside main.js, which handles the
   mobile menu and copy-email. */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Videos: autoplay muted loop, but only while on screen, so a long page
     doesn't decode fifteen videos at once. Reduced motion: no autoplay; the
     poster stays and the visitor can play it with the controls. */
  const videos = Array.from(document.querySelectorAll('main video'));

  const setMode = () => {
    videos.forEach((v) => {
      if (reduceMotion.matches) {
        v.pause();
        v.controls = true;
      } else {
        v.controls = false;
      }
    });
  };
  setMode();
  if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', setMode);

  const tryPlay = (v) => {
    if (reduceMotion.matches) return;
    if (v.preload === 'none') v.preload = 'auto';
    const p = v.play();
    if (p && p.catch) p.catch(() => {});      // autoplay blocked: poster stays
  };

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) tryPlay(e.target);
        else e.target.pause();
      });
    }, { rootMargin: '200px 0px', threshold: 0.01 });
    videos.forEach((v) => io.observe(v));
  } else {
    videos.forEach(tryPlay);
  }

  // Pause everything while the tab is hidden
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) videos.forEach((v) => v.pause());
  });

  /* In-page jumps ("scroll to final screens again") move the page without
     adding a history step, so the browser's back button and "back" behave. */
  document.querySelectorAll('[data-jump]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    });
  });
})();
