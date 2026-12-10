/* Shared site navigation behaviour: mobile sheet + escape/backdrop close. */
(function () {
  'use strict';
  if (window.__khNav) return;
  window.__khNav = 1;
  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }
  ready(function () {
    var bar = document.querySelector('.khnav');
    if (!bar) return;
    var btn = bar.querySelector('.khnav-burger');
    var sheet = bar.querySelector('.khnav-sheet');
    var close = sheet && sheet.querySelector('.khnav-close');
    if (!btn || !sheet) return;
    function open() {
      sheet.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
      document.body.classList.add('khnav-lock');
      var f = sheet.querySelector('a, button');
      if (f) f.focus({ preventScroll: true });
    }
    function shut() {
      sheet.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('khnav-lock');
    }
    btn.addEventListener('click', function () {
      if (sheet.classList.contains('open')) shut(); else open();
    });
    if (close) close.addEventListener('click', shut);
    sheet.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') shut();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') shut();
    });
  });
})();
