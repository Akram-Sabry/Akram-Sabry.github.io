/* Small first-visit prompt for akram-sabry.github.io. One tap subscribes. Never asked twice. */
(function () {
  var s = document.currentScript; if (!s) return;
  var CARD = s.dataset.card, ONLY_KC = s.dataset.kc;
  if (localStorage.getItem('kc_seen') === '1') return;
  if (document.documentElement.lang && document.documentElement.lang.indexOf('en') === 0) var EN = true;
  var T = EN ? { q: 'Want to be told about new courses and content?', y: 'Yes, notify me', n: 'No thanks', c: 'Open my card', x: 'Close' }
             : { q: 'تحب ننبهك بالجديد؟ كورسات ومحتوى جديد من خطوة.', y: 'أيوه، نبهني', n: 'لا شكرًا', c: 'افتح البطاقة', x: 'إغلاق' };
  function mount() {
    var kc = window.KC; if (!kc) return;
    var st = kc.state(); if (st === 'on' || st === 'denied' || st === 'unsupported') return;
    var b = document.createElement('div');
    b.setAttribute('role', 'dialog'); b.dir = EN ? 'ltr' : 'rtl';
    b.style.cssText = 'position:fixed;z-index:2147483000;bottom:14px;left:14px;right:14px;max-width:420px;margin:0 auto;background:#fff;color:#1b1b1b;border:1px solid #e6dcc6;border-radius:16px;box-shadow:0 8px 30px rgba(0,0,0,.18);padding:14px 16px;font:15px/1.6 system-ui,Tahoma,sans-serif';
    b.innerHTML = '<div style="margin-bottom:10px">' + T.q + '</div><div style="display:flex;gap:8px;flex-wrap:wrap"></div>';
    var row = b.lastChild;
    function btn(t, bg, fg, fn) { var x = document.createElement('button'); x.textContent = t; x.style.cssText = 'border:0;border-radius:10px;padding:9px 14px;font:inherit;cursor:pointer;background:' + bg + ';color:' + fg; x.onclick = fn; row.appendChild(x); return x; }
    function done() { localStorage.setItem('kc_seen', '1'); b.remove(); }
    if (st === 'need-install') btn(T.c, '#c99a45', '#fff', function () { done(); location.href = CARD; });
    else btn(T.y, '#c99a45', '#fff', function () { kc.subscribe().then(done, done); });
    btn(T.n, '#f1ece0', '#1b1b1b', done);
    document.body.appendChild(b);
  }
  var k = document.createElement('script'); k.src = ONLY_KC; k.dataset.api = s.dataset.api; k.dataset.key = s.dataset.key; k.dataset.sw = s.dataset.sw || '/khatwa-sw.js';
  k.onload = function () { setTimeout(mount, 4000); }; document.head.appendChild(k);
})();
