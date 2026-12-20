/* First-visit prompt for akram-sabry.github.io. One tap subscribes. Never asked twice.
   Sits as a thin bar at the very bottom, and only after the visitor has scrolled past the hero,
   so it never covers the first screen or the content above it. */
(function () {
  var s = document.currentScript; if (!s) return;
  var CARD = s.dataset.card, ONLY_KC = s.dataset.kc;
  if (localStorage.getItem('kc_seen') === '1') return;
  if (document.documentElement.lang && document.documentElement.lang.indexOf('en') === 0) var EN = true;
  var T = EN ? { q: 'Want to hear about new courses and content?', y: 'Yes, notify me', n: 'No thanks', c: 'Open my card', x: 'Close' }
             : { q: 'تحب ننبهك بالجديد؟ كورسات ومحتوى جديد من خطوة.', y: 'أيوه، نبهني', n: 'لا شكرًا', c: 'افتح البطاقة', x: 'إغلاق' };
  function mount() {
    var kc = window.KC; if (!kc) return;
    var st = kc.state(); if (st === 'on' || st === 'denied' || st === 'unsupported') return;
    var b = document.createElement('div');
    b.setAttribute('role', 'region'); b.setAttribute('aria-label', T.q); b.dir = EN ? 'ltr' : 'rtl';
    b.style.cssText = 'position:fixed;z-index:2147483000;bottom:0;left:0;right:0;display:flex;align-items:center;' +
      'justify-content:center;gap:10px 14px;flex-wrap:wrap;background:#151515;color:#f5f0e6;' +
      'border-top:1px solid #c99a45;padding:8px 14px calc(8px + env(safe-area-inset-bottom,0px));' +
      'font:14px/1.5 system-ui,Tahoma,sans-serif;transform:translateY(115%);transition:transform .35s ease;' +
      'box-shadow:0 -4px 18px rgba(0,0,0,.22)';
    b.innerHTML = '<span style="opacity:.93">' + T.q + '</span><span style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"></span>';
    var row = b.lastChild;
    function btn(t, bg, fg, fn) {
      var x = document.createElement('button'); x.textContent = t;
      x.style.cssText = 'border:0;border-radius:9px;padding:6px 13px;font:inherit;font-size:13px;cursor:pointer;background:' + bg + ';color:' + fg;
      x.onclick = fn; row.appendChild(x); return x;
    }
    function done() { localStorage.setItem('kc_seen', '1'); b.remove(); room(0); }
    if (st === 'need-install') btn(T.c, '#c99a45', '#fff', function () { done(); location.href = CARD; });
    else btn(T.y, '#c99a45', '#fff', function () { kc.subscribe().then(done, done); });
    btn(T.n, '#2c2c2c', '#f5f0e6', done);
    var x = btn('×', 'transparent', '#bdb6a8', done);
    x.setAttribute('aria-label', T.x); x.style.fontSize = '18px'; x.style.padding = '2px 8px';
    var shown = false;
    /* a fixed bar at the bottom must make room for everything else that sits there:
       the page gets bottom padding, and any other fixed element pinned to the bottom
       (the standards playbar, the site-assistant launcher) is lifted by the bar's height */
    function room(h) {
      document.documentElement.style.setProperty('--khbar-h', h + 'px');
      /* when the page has its own bar pinned to the bottom (the standards playbar),
         the assistant launcher has to clear that bar too, not just this one */
      var pb = document.querySelector('.playbar');
      var extra = pb ? Math.round(pb.getBoundingClientRect().height) + 10 : 0;
      document.documentElement.style.setProperty('--khbar-lift', h ? (h + extra) + 'px' : '');
      document.body.style.paddingBottom = h ? h + 'px' : '';
      try { window.dispatchEvent(new Event('resize')); } catch (e) {}
    }
    function show() {
      if (shown) return; shown = true;
      document.body.appendChild(b);
      requestAnimationFrame(function () { b.style.transform = 'translateY(0)'; room(b.offsetHeight || 52); });
    }
    function check() { if (window.scrollY > Math.max(600, window.innerHeight * 0.9)) show(); }
    window.addEventListener('scroll', check, { passive: true });
    check();
  }
  var st = document.createElement('style');
  st.textContent = '.playbar{margin-bottom:var(--khbar-h,0px) !important}' +
    '.sa-btn,.sa-teaser{margin-bottom:var(--khbar-lift,var(--khbar-h,0px)) !important}';
  document.head.appendChild(st);
  var k = document.createElement('script'); k.src = ONLY_KC; k.dataset.api = s.dataset.api; k.dataset.key = s.dataset.key; k.dataset.sw = s.dataset.sw || '/khatwa-sw.js';
  k.onload = function () { setTimeout(mount, 2500); }; document.head.appendChild(k);
})();
