(function () {
  var script = document.currentScript;
  var API = (script && script.dataset.api) || '';
  var KEY = (script && script.dataset.key) || '';
  var SW = (script && script.dataset.sw) || '/sw.js';
  function u8(b64) { b64 = b64.replace(/-/g, '+').replace(/_/g, '/'); while (b64.length % 4) b64 += '='; var r = atob(b64), o = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) o[i] = r.charCodeAt(i); return o; }
  var ua = navigator.userAgent;
  var KC = window.KC = {
    ios: /iPhone|iPad|iPod/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1),
    standalone: (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true,
    supported: function () { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; },
    state: function () { // 'unsupported' | 'need-install' | 'denied' | 'on' | 'off'
      if (KC.ios && !KC.standalone) return 'need-install';
      if (!KC.supported()) return 'unsupported';
      if (Notification.permission === 'denied') return 'denied';
      return localStorage.getItem('kc_on') === '1' && Notification.permission === 'granted' ? 'on' : 'off';
    },
    subscribe: function () {
      return Notification.requestPermission().then(function (p) {
        if (p !== 'granted') throw new Error('denied');
        return navigator.serviceWorker.register(SW);
      }).then(function () { return navigator.serviceWorker.ready; }).then(function (reg) {
        return reg.pushManager.getSubscription().then(function (s) { return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: u8(KEY) }); });
      }).then(function (sub) {
        return fetch(API + '/api/subscribe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.assign({ lang: ((document.documentElement.lang || 'ar') + '').slice(0, 2) }, sub.toJSON())) });
      }).then(function (r) { if (!r.ok) throw new Error('server'); localStorage.setItem('kc_on', '1'); localStorage.setItem('kc_seen', '1'); return true; });
    },
    unsubscribe: function () {
      return navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (s) {
        localStorage.removeItem('kc_on'); if (!s) return;
        return fetch(API + '/api/unsubscribe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ endpoint: s.endpoint }) }).then(function () { return s.unsubscribe(); });
      });
    }
  };
})();
