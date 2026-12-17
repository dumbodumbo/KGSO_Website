/*
 * study-guide.js
 * "NEW STUDY GUIDE" banner, navbar link and Schedule button. Everything stays hidden until a
 * study guide exists, so the site can go live before the guide is ready.
 *
 * To publish the guide, do ONE of these:
 *   1. Upload the PDF to assets/docs/ with exactly the file name in STUDY_GUIDE_URL below.
 *      The site checks for the file on every visit and shows the banner once it is there.
 *   2. Or paste a full link (Google Drive, Canva, etc.) into STUDY_GUIDE_URL instead.
 *      A full link (starting with https://) is shown straight away.
 * To hide everything again, set STUDY_GUIDE_URL to ''.
 *
 * Elements: [data-study-guide] get the link; the banner is #sg-banner and stays on screen.
 */

/* ====== STUDY GUIDE LINK: file in assets/docs/ or a full https:// link ====== */
const STUDY_GUIDE_URL = 'assets/docs/KGSO_XIII_Module_Study_Guide.pdf';
/* ============================================================================ */

(function () {
  'use strict';

  var root = document.documentElement;
  var url = (STUDY_GUIDE_URL || '').trim();
  if (!url || url === '#') return;

  var isExternal = /^https?:\/\//i.test(url);

  function enable() {
    [].forEach.call(document.querySelectorAll('[data-study-guide]'), function (el) {
      el.href = url;
      el.hidden = false;
    });
    root.classList.add('has-study-guide');

    var banner = document.getElementById('sg-banner');
    if (!banner) return;
    banner.hidden = false;
    // wait for the intro hand-off on the main page so the banner arrives with the navbar
    if (document.getElementById('intro') && !root.classList.contains('intro-done')) {
      window.addEventListener('kgso:intro-complete', function () { show(); }, { once: true });
    } else {
      show();
    }
  }

  /* The banner never hides. Its layout depends on the screen and on scrolling:
   *  - top of a wide page: floating card (CSS default)
   *  - portrait screens, or anywhere once scrolled (the logo has faded): ribbon under the navbar
   *  - short portrait phones at the top: ribbon on the bottom edge (no room above the logo) */
  var MODES = ['sg-ribbon', 'sg-ribbon-bottom'];
  var mode = null, swapTimer = null;

  function pickMode() {
    var w = window.innerWidth, h = window.innerHeight;
    if (window.scrollY > h * 0.4) return 'sg-ribbon';
    if (w / h <= 0.8) return h <= 700 ? 'sg-ribbon-bottom' : 'sg-ribbon';
    return '';
  }

  function applyMode(next) {
    MODES.forEach(function (c) { root.classList.toggle(c, c === next); });
    mode = next;
  }

  function show() {
    var bar = document.getElementById('navbar');
    function place() {
      if (bar) root.style.setProperty('--sg-top', Math.round(bar.getBoundingClientRect().bottom) + 'px');
    }
    function update() {
      place();
      var next = pickMode();
      if (next === mode) return;
      // fade out, move, fade back in
      clearTimeout(swapTimer);
      root.classList.remove('sg-banner-on');
      swapTimer = setTimeout(function () {
        applyMode(next);
        root.classList.add('sg-banner-on');
      }, 300);
    }
    place();
    applyMode(pickMode());
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, { passive: true });
    // next frame so the slide-in transition runs
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { place(); root.classList.add('sg-banner-on'); });
    });
  }

  if (isExternal) { enable(); return; }

  // Local file: only switch on once the PDF has actually been uploaded.
  if (!window.fetch) { enable(); return; }
  fetch(url, { method: 'HEAD', cache: 'no-cache' })
    .then(function (res) { if (res.ok) enable(); })
    .catch(function () {});
})();
