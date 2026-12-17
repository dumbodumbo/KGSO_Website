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
 * Elements: [data-study-guide] get the link; the banner is #sg-banner.
 */

/* ====== STUDY GUIDE LINK: file in assets/docs/ or a full https:// link ====== */
const STUDY_GUIDE_URL = 'assets/docs/KGSO_XIII_Module_Study_Guide.pdf';
/* ============================================================================ */

(function () {
  'use strict';

  var root = document.documentElement;
  var DISMISS_KEY = 'kgso_sg_dismissed';
  var url = (STUDY_GUIDE_URL || '').trim();
  if (!url || url === '#') return;

  var isExternal = /^https?:\/\//i.test(url);

  function dismissed() {
    try { return sessionStorage.getItem(DISMISS_KEY) === '1'; } catch (e) { return false; }
  }

  function enable() {
    [].forEach.call(document.querySelectorAll('[data-study-guide]'), function (el) {
      el.href = url;
      el.hidden = false;
    });
    root.classList.add('has-study-guide');

    var banner = document.getElementById('sg-banner');
    if (!banner || dismissed()) return;
    banner.hidden = false;
    // wait for the intro hand-off on the main page so the banner slides in with the navbar
    if (document.getElementById('intro') && !root.classList.contains('intro-done')) {
      window.addEventListener('kgso:intro-complete', function () { show(banner); }, { once: true });
    } else {
      show(banner);
    }

    var close = banner.querySelector('.sg-close');
    if (close) close.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      try { sessionStorage.setItem(DISMISS_KEY, '1'); } catch (err) {}
      root.classList.remove('sg-banner-on');
      setTimeout(function () { banner.hidden = true; }, 300);
    });
  }

  function show(banner) {
    var bar = document.getElementById('navbar');
    // phones: the ribbon sits just under the navbar, whatever its height
    function place() {
      if (bar) root.style.setProperty('--sg-top', Math.round(bar.getBoundingClientRect().bottom) + 'px');
    }
    // the banner is a first-screen promo; it slides away once you scroll on
    function onScroll() {
      root.classList.toggle('sg-scrolled', window.scrollY > window.innerHeight * 0.4);
    }
    place(); onScroll();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', onScroll, { passive: true });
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
