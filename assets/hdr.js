/* shared header behaviour: mobile sheet open/close, tools dropdown on touch */
(function () {
  var b = document.getElementById('khmenubtn'), s = document.getElementById('khsheet');
  if (b && s) {
    b.addEventListener('click', function () {
      var o = s.classList.toggle('open');
      b.setAttribute('aria-expanded', o ? 'true' : 'false');
      document.body.style.overflow = o ? 'hidden' : '';
    });
    s.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { s.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { s.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; }
    });
  }
  var d = document.querySelector('.khhdr .khdrop');
  if (d) {
    var t = d.querySelector('a');
    if (t) t.addEventListener('click', function (e) {
      if (window.matchMedia('(hover:none)').matches) { e.preventDefault(); d.classList.toggle('open'); }
    });
  }
})();
