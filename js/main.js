/* sowparni portfolio: main.js
   Minimal JS (design.md §11). Later steps add: loader, menu, copy-to-clipboard,
   About row scroll, current-section highlight, card transitions. */

(() => {
  'use strict';

  /* Feature flags ---------------------------------------------------------- */
  const SHOW_SIDE_QUESTS = false; // design.md §2: not in v1

  /* Side Quests ------------------------------------------------------------ */
  if (SHOW_SIDE_QUESTS) {
    document.querySelectorAll('[data-flag="side-quests"]').forEach((el) => {
      el.hidden = false;
    });
  }
})();
