/* Case study pages (design.md §7). Runs alongside main.js, which handles the
   mobile menu and copy-email. */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Videos: autoplay muted loop, but only while on screen, so a long page
     doesn't decode fifteen videos at once. Reduced motion: no autoplay; the
     poster stays and the visitor can play it with the controls. */
  const videos = Array.from(document.querySelectorAll('.cs-video'));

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

  /* Back: if the visitor came from the home page, step back in history so
     they land exactly where they were. Otherwise follow the link to the card. */
  const back = document.querySelector('[data-back]');
  if (back) {
    back.addEventListener('click', (e) => {
      let fromHome = false;
      try {
        const ref = new URL(document.referrer);
        fromHome = ref.origin === location.origin && (ref.pathname === '/' || ref.pathname === '/index.html');
      } catch (err) {}
      if (fromHome && history.length > 1) {
        e.preventDefault();
        history.back();
      }
    });
  }
})();
